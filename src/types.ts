import type { CSSProperties } from 'react';

export type Locale = 'ru' | 'ro';

export type Category = {
  slug: string;
  name: string;
  image: string;
  moduleCount: number;
  fieldCount: number;
};

export type WorkModule = {
  key: string;
  label: string;
  defaultEnabled?: boolean;
  stageCodes: string[];
  fieldKeys: string[];
  helpText?: string;
  section?: string;
};

export type CustomField = {
  key: string;
  label: string;
  type: 'number' | 'boolean' | 'select' | 'text';
  unit?: string;
  required: boolean;
  defaultValue?: unknown;
  options?: string[];
  validation?: { min?: number; max?: number };
  helpText?: string;
  section?: string;
  placeholder?: string;
  dependentOnKey?: string;
  dependentOnValues?: string[];
  professional?: boolean;
};

export type ProfessionalProfile = {
  usesRoomPlan: boolean;
  summary: string;
  criticalFieldKeys: string[];
  supplierCostKeys: string[];
};

export type DiagnosticQuestion = {
  key: string;
  label: string;
  type: 'boolean' | 'number' | 'select';
  options?: string[];
};

export type BlueprintConfig = {
  workModules?: WorkModule[];
  customFields?: CustomField[];
  diagnosticQuestions: DiagnosticQuestion[];
  defaultMarginPct: number;
  estimatorOnlyPricing?: boolean;
  siteFloorApplicable?: boolean;
  accessDifficultyImpact?: {
    easy: number;
    medium: number;
    difficult: number;
    appliesToMaterial?: boolean;
  };
  urgencyImpact?: {
    urgent: number;
    emergency: number;
    appliesToMaterial?: boolean;
  };
  professionalProfile?: ProfessionalProfile;
  pricingRules: PricingRule[];
};

export type PricingRule = {
  priceKey: string;
  stageCode: string;
  description: string;
  unit: string;
  qtyKey: string;
  unitPrice: number;
  kind?: 'labor' | 'material';
  moduleKey?: string;
  enabledWhen?: { moduleEnabled?: string };
};

export type CategoryDetail = {
  slug: string;
  name: string;
  image: string;
  config: BlueprintConfig;
  defaults: Record<string, unknown>;
  priceBook: { version: string; currency: string; status: string; region?: string; pricedAt?: string | null };
};

export type EstimateLine = {
  stageCode: string;
  ruleKey: string;
  description: string;
  qty: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
  source: string;
  kind: 'labor' | 'material';
  resourceType?: 'labor' | 'material' | 'equipment' | 'subcontract';
};

export type EstimateStage = {
  code: string;
  name: string;
  durationDays: number | null;
  laborTotal: number;
  materialTotal: number;
  total: number;
  lines: EstimateLine[];
};

export type EstimateResult = {
  category: { slug: string; name: string };
  priceBook: { version: string; currency: string; status: string; region?: string; pricedAt?: string | null };
  pricing: {
    source: 'estimator';
    requiredRuleKeys: string[];
    missingRuleKeys: string[];
    requiredCount: number;
    filledCount: number;
    complete: boolean;
  };
  assumptions: {
    accessDifficulty: string;
    urgency: string;
    laborMultiplier: number;
    materialMultiplier: number;
    includeMaterials: boolean;
    marginPct: number;
    riskReservePct: number;
    vatRate: number;
  };
  /** Delivery duration entered explicitly by the estimator; never system-derived. */
  durationDays: number | null;
  projectSummary?: null | {
    type: 'construction';
    title: string;
    location: string;
    objectType: 'house' | 'multi_residential' | 'commercial' | 'industrial' | 'civil_works' | 'other';
    workType: 'new' | 'extension' | 'reconstruction' | 'repair';
    customerType: 'private' | 'business' | 'public';
    grossAreaM2: number;
    floors: number;
    quoteValidDays: number;
    phaseCount: number;
    documents: {
      projectStatus: 'missing' | 'concept' | 'execution' | 'verified';
      geotechnicalStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      topographicStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      urbanismCertificateStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      buildingPermitStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      landRightsConfirmed: boolean;
      technicalSupervisorAssigned: boolean;
      responsibleTechnicalExecutorAssigned: boolean;
      authorSupervisionIncluded: boolean;
    };
    milestones: Array<{ name: string; paymentPct: number; durationDays: number; acceptance: string }>;
  } | {
    type: 'roof';
    title: string;
    location: string;
    workType: 'new' | 'replacement' | 'repair';
    roofSystem: 'pitched' | 'flat' | 'mixed';
    zoneCount: number;
    quoteValidDays: number;
    warrantyMonths: number;
    documents: {
      projectStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      permitStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      structuralAssessmentStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      asbestosSurveyStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
    };
    milestones: Array<{ name: string; paymentPct: number; durationDays: number; acceptance: string }>;
  } | {
    type: 'windows_doors';
    title: string;
    location: string;
    workType: 'new' | 'replacement' | 'repair';
    productCount: number;
    totalAreaM2: number;
    quoteValidDays: number;
    warrantyMonths: number;
    documents: {
      measurementStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      joinerySpecificationStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      installationMethodStatus: 'unknown' | 'not_required' | 'required_missing' | 'available';
      materialCertificatesIncluded: boolean;
      handoverIncluded: boolean;
    };
    products: Array<{ name: string; kind: string; quantity: number; widthMm: number; heightMm: number; material: string; installationType: string; uwWm2k: number }>;
  } | {
    type: 'solar';
    title: string;
    location: string;
    connectionMode: 'grid' | 'hybrid' | 'off_grid';
    architecture: 'string' | 'string_optimizers' | 'microinverter';
    dso: string;
    zoneCount: number;
    panelCount: number;
    dcPowerKwp: number;
    acPowerKw: number;
    batteryUsableKwh: number;
    quoteValidDays: number;
    warrantyMonths: number;
    documents: {
      gridApplicationStatus: string;
      connectionNoticeStatus: string;
      electricalProjectStatus: string;
      structuralAssessmentStatus: string;
      commissioningStatus: string;
    };
    milestones: Array<{ name: string; paymentPct: number; durationDays: number; acceptance: string }>;
  } | {
    type: 'facade';
    title: string;
    location: string;
    workType: 'new' | 'renovation' | 'repair' | 'painting';
    objectType: 'house' | 'apartment_block' | 'commercial' | 'other';
    zoneCount: number;
    netAreaM2: number;
    grossAreaM2: number;
    handoverIncluded: boolean;
    outsideCityKm: number;
  } | {
    type: 'paving';
    title: string;
    location: string;
    workType: 'new' | 'replacement' | 'repair' | 'relaying';
    zoneCount: number;
    pavementAreaM2: number;
    outsideCityKm: number;
    handoverIncluded: boolean;
  };
  stages: EstimateStage[];
  resourceTotals?: { labor: number; material: number; equipment: number; subcontract: number };
  totals: {
    laborTotal: number;
    materialTotal: number;
    subtotal: number;
    riskReserveAmount: number;
    marginAmount: number;
    grandTotal: number;
    vatAmount: number;
    grandTotalWithVat: number;
    currency: string;
  };
  warnings: Array<{ key: string; severity: 'info' | 'warning'; message: string }>;
  quality: {
    score: number;
    status: 'ready' | 'review' | 'draft';
    missingFields: string[];
    supplierQuotesMissing: boolean;
  };
  disclaimer: string;
};

export type Room = { id: string; name: string; width: number; height: number };

export type CustomEstimateItem = {
  id: string;
  title: string;
  kind: 'labor' | 'material' | 'service';
  section: string;
  quantity: number;
  unit: 'buc' | 'm' | 'm2' | 'm3' | 'kg' | 't' | 'l' | 'ore' | 'zi' | 'set' | 'lot' | 'punct' | 'kW' | 'kWp';
  unitPriceMinor: number;
  note?: string;
};

export type CalculationSettings = {
  marginPct: number;
  riskReservePct: number;
  vatRate: number;
  accessDifficulty: 'easy' | 'medium' | 'difficult';
  urgency: 'normal' | 'urgent' | 'emergency';
  siteFloor: number;
};

export type CompanyBranding = {
  companyName: string;
  logoDataUrl?: string;
};

export type PdfExportOffer = {
  mode: 'mock' | 'placeholder';
  status: 'payment_required' | 'coming_soon';
  canExport: boolean;
  pdfPriceMinor: number;
  brandingPriceMinor: number;
  currency: 'MDL';
  fractionDigits: 2;
};

export type LaunchPromotion = {
  code: string;
  discountPercent: number;
  limit: number;
  used: number;
  remaining: number;
  active: boolean;
};

export type CheckoutPricing = {
  subtotalMinor: number;
  discountMinor: number;
  totalMinor: number;
  discountPercent: number;
  promoCode: string | null;
  currency: 'MDL';
  fractionDigits: 2;
};

export type PdfCheckout = {
  status: 'pending';
  checkoutId: string;
  checkoutToken: string;
  pricing: CheckoutPricing;
  expiresAt: number;
};

export type ConfirmedPdfCheckout = {
  status: 'paid';
  paymentToken: string;
  pricing: CheckoutPricing;
  expiresAt: number;
};

export type Scene3DPart = {
  style: CSSProperties;
  faces: CSSProperties[];
};

export type SummaryStatus = 'done' | 'current' | 'todo';

export type SummarySection = {
  label: string;
  status: SummaryStatus;
};
