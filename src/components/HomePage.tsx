import { Calculator, CheckCircle2, FileText, FolderOpen, Layers3, SlidersHorizontal } from 'lucide-react';
import type { Category, LaunchPromotion, Locale, PdfExportOffer } from '../types';

type Props = {
  categories: Category[];
  locale: Locale;
  onStart: () => void;
  onCategory: (slug: string) => void;
  pdfOffer: PdfExportOffer;
  launchPromotion: LaunchPromotion | null;
};

function formatMinor(value: number, offer: PdfExportOffer, locale: Locale) {
  const amount = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'ro-RO', {
    minimumFractionDigits: offer.fractionDigits,
    maximumFractionDigits: offer.fractionDigits,
  }).format(value / (10 ** offer.fractionDigits));
  return `${amount} ${offer.currency}`;
}

export function HomePage({ locale, pdfOffer, launchPromotion }: Props) {
  const ru = locale === 'ru';

  return (
    <main className="home-page" id="top">
      <section className="home-hero">
        <div className="home-hero-copy">
          <h1>{ru ? <>Смета, в которой <em>всё сходится.</em></> : <>Devizul în care <em>totul se leagă.</em></>}</h1>
          <p>{ru
            ? 'Соберите объёмы, работы, свои цены и условия проекта в одном понятном расчёте — без скрытых расценок и случайных коэффициентов.'
            : 'Adunați volumele, lucrările, prețurile proprii și condițiile proiectului într-un calcul clar — fără tarife ascunse.'}</p>
        </div>
        <div className="home-hero-visual">
          <div className="hero-visual-label hero-label-before"><span>01</span>{ru ? 'Исходные данные' : 'Date inițiale'}</div>
          <img src="/illustrations/forma-home-hero-v5.png" alt={ru ? 'От разрозненных замеров и документов к структурированной смете' : 'De la măsurători și documente separate la un deviz structurat'} />
          <div className="hero-visual-label hero-label-after"><CheckCircle2 size={15} /><span>05</span>{ru ? 'Готовая смета' : 'Deviz final'}</div>
        </div>
      </section>

      <section className="home-pricing" id="pricing">
        <div className="home-pricing-copy">
          <h2>{ru ? 'Платите только за готовый документ.' : 'Plătiți doar pentru documentul final.'}</h2>
          <p>{ru
            ? 'Расчёт и заполнение сметы доступны бесплатно. Оплата нужна только перед скачиванием готового PDF.'
            : 'Calculul și completarea devizului sunt gratuite. Plata este necesară doar înainte de descărcarea PDF-ului final.'}</p>
          <div className="home-pricing-features">
            <span><CheckCircle2 size={16} />{ru ? 'Расчёт без оплаты' : 'Calcul fără plată'}</span>
            <span><CheckCircle2 size={16} />{ru ? 'Проверка итогов' : 'Verificarea totalurilor'}</span>
            <span><CheckCircle2 size={16} />{ru ? 'PDF для клиента' : 'PDF pentru client'}</span>
          </div>
        </div>

        <div className="home-price-board">
          <div className="home-price-main">
            <small>{ru ? 'PDF-ДОКУМЕНТ' : 'DOCUMENT PDF'}</small>
            <strong>{pdfOffer.pdfPriceMinor > 0 ? formatMinor(pdfOffer.pdfPriceMinor, pdfOffer, locale) : '—'}</strong>
            <span>{ru ? 'Один готовый документ' : 'Un document final'}</span>
          </div>
          <div className="home-price-branding">
            <span>{ru ? 'Фирменное оформление' : 'Personalizare companie'}</span>
            <strong>{pdfOffer.brandingPriceMinor > 0 ? `+${formatMinor(pdfOffer.brandingPriceMinor, pdfOffer, locale)}` : '—'}</strong>
            <small>{ru ? 'Логотип и название компании' : 'Logo și denumirea companiei'}</small>
          </div>
          {launchPromotion?.active && (
            <div className="home-launch-offer">
              <div>
                <small>LAUNCH OFFER</small>
                <strong>−{launchPromotion.discountPercent}%</strong>
              </div>
              <div className="home-promo-code"><span>{ru ? 'ПРОМОКОД' : 'COD PROMO'}</span><b>{launchPromotion.code}</b></div>
              <p>{ru
                ? `Осталось ${launchPromotion.remaining} из ${launchPromotion.limit} активаций`
                : `Au rămas ${launchPromotion.remaining} din ${launchPromotion.limit} activări`}</p>
            </div>
          )}
        </div>
      </section>

      <section className="home-process" id="process">
        <div className="home-section-heading">
          <h2>{ru ? 'Пять шагов до PDF' : 'Cinci pași până la PDF'}</h2>
        </div>
        <div className="process-grid">
          <article><i>01</i><FolderOpen size={22} /><h3>{ru ? 'Создайте проект' : 'Creați proiectul'}</h3><p>{ru ? 'Назовите проект и выберите нужную категорию. Черновики сохраняются автоматически — к расчёту можно вернуться позже.' : 'Denumiți proiectul și alegeți categoria. Schițele se salvează automat, astfel încât puteți reveni oricând.'}</p></article>
          <article><i>02</i><Layers3 size={22} /><h3>{ru ? 'Соберите состав' : 'Formați conținutul'}</h3><p>{ru ? 'Добавьте только реальные работы и объёмы: помещения, оборудование, материалы, трассы или другие параметры выбранной категории.' : 'Adăugați doar lucrările și volumele reale: încăperi, echipamente, materiale, trasee sau alți parametri ai categoriei.'}</p></article>
          <article><i>03</i><Calculator size={22} /><h3>{ru ? 'Укажите свои цены' : 'Indicați prețurile dvs.'}</h3><p>{ru ? 'Заполните расценки для используемых позиций и при необходимости добавьте собственные работы или материалы.' : 'Completați tarifele pozițiilor utilizate și, dacă este necesar, adăugați lucrări sau materiale proprii.'}</p></article>
          <article><i>04</i><SlidersHorizontal size={22} /><h3>{ru ? 'Настройте условия' : 'Configurați condițiile'}</h3><p>{ru ? 'Учтите сложность доступа, срочность, этаж, материалы, маржу, резерв и НДС — итог пересчитается автоматически.' : 'Luați în calcul accesul, urgența, etajul, materialele, marja, rezerva și TVA-ul — totalul se recalculează automat.'}</p></article>
          <article><i>05</i><FileText size={22} /><h3>{ru ? 'Проверьте и скачайте' : 'Verificați și descărcați'}</h3><p>{ru ? 'Сверьте работы, материалы и итог, добавьте название и логотип компании, затем оформите PDF для клиента.' : 'Verificați lucrările, materialele și totalul, adăugați denumirea și logo-ul companiei, apoi generați PDF-ul pentru client.'}</p></article>
        </div>
      </section>

    </main>
  );
}
