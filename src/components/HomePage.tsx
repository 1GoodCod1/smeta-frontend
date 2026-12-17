import { ArrowRight } from 'lucide-react';
import type { Category, LaunchPromotion, Locale, PdfExportOffer } from '../types';
import { CategoryMark } from './CategoryRail';

type Props = {
  categories: Category[];
  locale: Locale;
  pdfOffer: PdfExportOffer;
  launchPromotion: LaunchPromotion | null;
  onStart: () => void;
};

export function StartEstimateButton({ locale, onStart }: { locale: Locale; onStart: () => void }) {
  const ru = locale === 'ru';
  return (
    <button type="button" className="home-v3-start" onClick={onStart}>
      {ru ? 'Составить смету' : 'Întocmiți devizul'}
      <ArrowRight size={18} />
    </button>
  );
}

function formatMinor(value: number, offer: PdfExportOffer, locale: Locale) {
  return new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'ro-RO', {
    minimumFractionDigits: offer.fractionDigits,
    maximumFractionDigits: offer.fractionDigits,
  }).format(value / (10 ** offer.fractionDigits));
}

export function HomePage({ categories, locale, pdfOffer, launchPromotion, onStart }: Props) {
  const ru = locale === 'ru';
  const zero = formatMinor(0, pdfOffer, locale);
  const pdfPrice = pdfOffer.pdfPriceMinor > 0 ? formatMinor(pdfOffer.pdfPriceMinor, pdfOffer, locale) : '—';
  const brandingPrice = pdfOffer.brandingPriceMinor > 0 ? `+${formatMinor(pdfOffer.brandingPriceMinor, pdfOffer, locale)}` : '—';
  const today = new Date().toLocaleDateString(ru ? 'ru-RU' : 'ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const services = ru
    ? [
        ['Расчёт объёмов по помещениям', 'без лимита'],
        ['Ваши ставки — сохраняются', 'все работы'],
        ['Наценка, резерв и НДС', 'авто'],
        ['Черновики в браузере', 'без регистрации'],
      ]
    : [
        ['Calculul volumelor pe încăperi', 'nelimitat'],
        ['Tarifele dvs. — se păstrează', 'toate lucrările'],
        ['Marjă, rezervă și TVA', 'automat'],
        ['Ciorne în browser', 'fără cont'],
      ];

  const steps = ru
    ? [
        ['Направление', 'выберите вид работ'],
        ['Состав', 'отметьте работы и объёмы'],
        ['Цены', 'ваши ставки — один раз'],
        ['Условия', 'наценка, резерв, НДС'],
        ['PDF', 'готовый документ клиенту'],
      ]
    : [
        ['Direcția', 'alegeți tipul lucrărilor'],
        ['Conținutul', 'bifați lucrările și volumele'],
        ['Prețurile', 'tarifele dvs. — o singură dată'],
        ['Condițiile', 'marjă, rezervă, TVA'],
        ['PDF', 'documentul final pentru client'],
      ];

  return (
    <main className="home-page doc-home" id="top">
      <article className="doc-sheet doc-home-sheet">
        <header className="doc-sheet-head doc-mono">
          <span>{ru ? 'СМЕТА № 0001' : 'DEVIZ NR. 0001'}</span>
          <span>{today}</span>
        </header>

        <section className="doc-home-lead">
          <h1>{ru ? <>Сметы, которые<br /><mark className="doc-mark">не стыдно отправить</mark></> : <>Devize pe care<br /><mark className="doc-mark">le trimiteți cu drag</mark></>}</h1>
          <p>{ru
            ? <>Объёмы, ставки и НДС складываются в <strong>один аккуратный PDF</strong>. Без Excel и формул.</>
            : <>Volumele, tarifele și TVA se adună într-<strong>un singur PDF curat</strong>. Fără Excel și formule.</>}</p>
          <span className="doc-pen doc-home-note" aria-hidden="true">{ru ? <>так выглядит<br />ваш PDF ↓</> : <>așa arată<br />PDF-ul dvs. ↓</>}</span>
          <div className="doc-home-cta">
            <StartEstimateButton locale={locale} onStart={onStart} />
            <small>{ru ? <>Считать — <b>бесплатно</b></> : <>Calculul — <b>gratuit</b></>}</small>
          </div>
        </section>

        <section className="doc-home-section" id="pricing" aria-labelledby="doc-home-pricing">
          <h2 id="doc-home-pricing">{ru ? 'Что входит' : 'Ce include'}</h2>
          <div className="doc-table-wrap">
            <table className="doc-table">
              <thead className="doc-mono">
                <tr>
                  <th>№</th>
                  <th>{ru ? 'Услуга' : 'Serviciu'}</th>
                  <th>{ru ? 'Объём' : 'Volum'}</th>
                  <th>{pdfOffer.currency}</th>
                </tr>
              </thead>
              <tbody>
                {services.map(([name, qty], index) => (
                  <tr key={name}>
                    <td className="doc-mono">{String(index + 1).padStart(2, '0')}</td>
                    <td>{name}</td>
                    <td>{qty}</td>
                    <td className="doc-mono">{zero}</td>
                  </tr>
                ))}
                <tr className="doc-table-key">
                  <td className="doc-mono">05</td>
                  <td>{ru ? 'PDF для клиента' : 'PDF pentru client'}</td>
                  <td>{ru ? '1 шт' : '1 buc.'}</td>
                  <td className="doc-mono"><span className="doc-circled">{pdfPrice}<svg viewBox="0 0 104 44" preserveAspectRatio="none" aria-hidden="true"><path d="M10 24C6 8 90 2 98 18c5 12-30 22-62 22C14 40 4 32 12 16" /></svg></span></td>
                </tr>
                <tr>
                  <td className="doc-mono">06</td>
                  <td>{ru ? 'Логотип и реквизиты' : 'Logo și datele firmei'}</td>
                  <td>{ru ? 'опция' : 'opțional'}</td>
                  <td className="doc-mono">{brandingPrice}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="doc-home-total">
            <span>{ru ? 'Пока вы считаете' : 'Cât timp calculați'}</span>
            <strong className="doc-mono"><mark className="doc-mark">{zero} {pdfOffer.currency}</mark></strong>
          </div>
          <p className="doc-pen doc-home-total-note">{ru ? '↑ платите только за PDF' : '↑ plătiți doar PDF-ul'}</p>
          {launchPromotion?.active && (
            <p className="doc-home-promo">
              <b className="doc-stamp">−{launchPromotion.discountPercent}%</b>
              <span>{ru ? 'по коду' : 'cu codul'} <code className="doc-mono">{launchPromotion.code}</code> · {ru ? `осталось ${launchPromotion.remaining}` : `au rămas ${launchPromotion.remaining}`}</span>
            </p>
          )}
        </section>

        <section className="doc-home-section" id="process" aria-labelledby="doc-home-process">
          <h2 id="doc-home-process">{ru ? 'Как это работает' : 'Cum funcționează'}</h2>
          <ol className="doc-clauses">
            {steps.map(([title, text]) => (
              <li key={title}>
                <p><strong>{title}</strong> — {text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="doc-home-section" id="categories" aria-labelledby="doc-home-categories">
          <h2 id="doc-home-categories">{ru ? 'Направления' : 'Direcții'}</h2>
          <ul className="doc-annex">
            {categories.map((category) => (
              <li key={category.slug}>
                <CategoryMark slug={category.slug} />
                <span>{category.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="doc-sign">
          <div className="doc-sign-lines">
            <div>
              <svg viewBox="0 0 200 60" aria-hidden="true"><path d="M6 40C20 10 30 10 34 38c2 12 14-18 24-8s18 14 26-4c6-12 14 14 26 6s30-12 40-2c10 8 25 0 44-6" /></svg>
              <span>{ru ? 'Исполнитель' : 'Executant'}</span>
            </div>
            <div>
              <i />
              <span>{ru ? 'Заказчик' : 'Beneficiar'}</span>
            </div>
          </div>
          <StartEstimateButton locale={locale} onStart={onStart} />
        </footer>
      </article>
    </main>
  );
}
