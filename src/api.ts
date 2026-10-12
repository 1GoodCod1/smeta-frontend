import type {
  CalculationSettings,
  Category,
  CategoryDetail,
  CompanyBranding,
  ConfirmedPdfCheckout,
  CustomEstimateItem,
  EstimateResult,
  LaunchPromotion,
  Locale,
  PdfCheckout,
  PdfExportOffer,
  Room,
} from './types';

const API_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

class ApiResponseError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export type EstimateInput = {
  categorySlug: string;
  locale: Locale;
  diagnostic: Record<string, unknown>;
  rooms: Room[];
  usesRoomPlan: boolean;
  settings: CalculationSettings;
  unitPrices: Record<string, number>;
  customItems: CustomEstimateItem[];
};

async function request<T>(path: string, init?: RequestInit, retries = 0): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    init?.signal?.throwIfAborted();
    try {
      const response = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: { 'Content-Type': 'application/json', ...init?.headers },
      });
      if (response.ok) return response.json() as Promise<T>;

      const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
      const responseMessage = payload?.message;
      const message = Array.isArray(responseMessage) ? responseMessage[0] : responseMessage;
      throw new ApiResponseError(message ?? `HTTP ${response.status}`, response.status);
    } catch (reason: unknown) {
      if (
        init?.signal?.aborted
        || attempt >= retries
        || (reason instanceof ApiResponseError && reason.status < 500)
      ) throw reason;
    }

    await new Promise((resolve) => window.setTimeout(resolve, Math.min(500 * 2 ** attempt, 2_000)));
  }
}

export function getCategories(locale: Locale, signal?: AbortSignal) {
  return request<Category[]>(`/categories?lang=${locale}`, { signal }, 8);
}

export function getCategory(slug: string, locale: Locale, signal?: AbortSignal) {
  return request<CategoryDetail>(`/categories/${encodeURIComponent(slug)}?lang=${locale}`, { signal }, 8);
}

export function getPdfExportOffer(signal?: AbortSignal) {
  return request<PdfExportOffer>('/export/offer', { signal }, 4);
}

export function getLaunchPromotion(signal?: AbortSignal) {
  return request<LaunchPromotion>('/promotions/launch', { signal }, 4);
}

function estimatePayload(input: EstimateInput) {
  return {
    categorySlug: input.categorySlug,
    locale: input.locale,
    diagnostic: input.diagnostic,
    plan2d: {
      rooms: (input.usesRoomPlan ? input.rooms : []).map((room, index) => ({
        ...room,
        x: index * 0.4,
        y: index * 0.4,
      })),
      points: [],
    },
    ...input.settings,
    unitPrices: input.unitPrices,
    customItems: input.customItems,
  };
}

export function checkoutPdf(categorySlug: string, branded: boolean, locale: Locale, promoCode?: string) {
  return request<PdfCheckout>('/export/checkout', {
    method: 'POST',
    body: JSON.stringify({ categorySlug, branded, locale, ...(promoCode?.trim() ? { promoCode: promoCode.trim() } : {}) }),
  });
}

export function confirmPdfCheckout(checkoutToken: string, locale: Locale) {
  return request<ConfirmedPdfCheckout>('/export/checkout/confirm', {
    method: 'POST',
    body: JSON.stringify({ checkoutToken, locale }),
  });
}

export function calculateEstimate(input: EstimateInput, signal?: AbortSignal) {
  return request<EstimateResult>('/calculate', {
    method: 'POST',
    signal,
    body: JSON.stringify(estimatePayload(input)),
  });
}

export async function downloadEstimatePdf(input: EstimateInput, branding: CompanyBranding, paymentToken: string, projectTitle = ''): Promise<void> {
  const response = await fetch(`${API_URL}/export/pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...estimatePayload(input),
      branding: {
        ...(branding.companyName.trim() ? { companyName: branding.companyName.trim() } : {}),
        ...(branding.logoDataUrl ? { logoDataUrl: branding.logoDataUrl } : {}),
      },
      ...(projectTitle.trim() ? { projectTitle: projectTitle.trim() } : {}),
      paymentToken,
    }),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { message?: string | string[] } | null;
    const responseMessage = payload?.message;
    const message = Array.isArray(responseMessage) ? responseMessage[0] : responseMessage;
    throw new Error(message ?? `HTTP ${response.status}`);
  }

  const blob = await response.blob();
  if (blob.type !== 'application/pdf' || blob.size < 5 || await blob.slice(0, 5).text() !== '%PDF-') {
    throw new Error('Invalid PDF response');
  }
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const encodedFilename = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  let filename = disposition.match(/filename="([^"]+)"/i)?.[1] ?? `forma-${input.categorySlug}.pdf`;
  if (encodedFilename) {
    try { filename = decodeURIComponent(encodedFilename); }
    catch { /* Keep the safe ASCII fallback supplied by the server. */ }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
