import { ArrowRight, Calculator, CheckCircle2, FileText, Layers3, Ruler } from 'lucide-react';
import { useState } from 'react';
import type { Category, LaunchPromotion, Locale, PdfExportOffer } from '../types';
import { CategoryIllustration } from './CategoryIllustration';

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

export function HomePage({ categories, locale, onStart, onCategory, pdfOffer, launchPromotion }: Props) {
  const ru = locale === 'ru';
  const [featuredSlug, setFeaturedSlug] = useState('');
  const featuredCategory = categories.find((category) => category.slug === featuredSlug) ?? categories[0];

  return (
    <main className="home-page" id="top">
      <section className="home-hero">
        <div className="home-hero-copy">
          <h1>{ru ? <>Смета, в которой <em>всё сходится.</em></> : <>Devizul în care <em>totul se leagă.</em></>}</h1>
          <p>{ru
            ? 'Соберите объёмы, работы, свои цены и условия проекта в одном понятном расчёте — без скрытых расценок и случайных коэффициентов.'
            : 'Adunați volumele, lucrările, prețurile proprii și condițiile proiectului într-un calcul clar — fără tarife ascunse.'}</p>
          <div className="home-hero-actions">
            <button type="button" className="home-primary" onClick={onStart}>{ru ? 'Создать смету' : 'Creează devizul'}<ArrowRight size={18} /></button>
            <a href="#categories">{ru ? 'Выбрать категорию' : 'Alege categoria'}</a>
          </div>
        </div>
        <div className="home-hero-visual">
          <div className="hero-visual-label hero-label-before"><span>01</span>{ru ? 'Исходные данные' : 'Date inițiale'}</div>
          <img src="/illustrations/forma-home-hero.png" alt={ru ? 'От разрозненных замеров и документов к структурированной смете' : 'De la măsurători și documente separate la un deviz structurat'} />
          <div className="hero-visual-label hero-label-after"><CheckCircle2 size={15} /><span>04</span>{ru ? 'Готовая смета' : 'Deviz final'}</div>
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

      <section className="home-categories" id="categories">
        <div className="home-section-heading home-heading-row">
          <div><h2>{ru ? 'Выберите тип сметы' : 'Alegeți tipul devizului'}</h2></div>
        </div>
        <div className="home-category-showcase">
          {featuredCategory && (
            <button type="button" className="category-feature" onClick={() => onCategory(featuredCategory.slug)}>
              <span className="category-feature-art"><CategoryIllustration slug={featuredCategory.slug} /></span>
              <span className="category-feature-copy">
                <small>{featuredCategory.moduleCount} {ru ? 'разделов' : 'module'} · {featuredCategory.fieldCount} {ru ? 'параметров' : 'parametri'}</small>
                <strong>{featuredCategory.name}</strong>
                <i>{ru ? 'Начать расчёт' : 'Începe calculul'}<ArrowRight size={17} /></i>
              </span>
            </button>
          )}
          <div className="category-directory">
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                className={featuredCategory?.slug === category.slug ? 'active' : ''}
                onPointerEnter={() => setFeaturedSlug(category.slug)}
                onFocus={() => setFeaturedSlug(category.slug)}
                onClick={() => onCategory(category.slug)}
              >
                <span><strong>{category.name}</strong><em>{category.moduleCount} / {category.fieldCount}</em></span>
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="home-process" id="process">
        <div className="home-section-heading">
          <h2>{ru ? 'От категории до документа — четыре понятных решения.' : 'De la categorie la document — patru decizii clare.'}</h2>
        </div>
        <div className="process-grid">
          <article><i>01</i><Layers3 size={22} /><h3>{ru ? 'Выберите состав' : 'Alegeți conținutul'}</h3><p>{ru ? 'Включайте только нужные работы. Ничего не отмечено заранее.' : 'Includeți doar lucrările necesare. Nimic nu este bifat implicit.'}</p></article>
          <article><i>02</i><Ruler size={22} /><h3>{ru ? 'Укажите объёмы' : 'Indicați volumele'}</h3><p>{ru ? 'Профессиональные поля и корректные единицы зависят от категории.' : 'Câmpurile profesionale și unitățile corecte depind de categorie.'}</p></article>
          <article><i>03</i><Calculator size={22} /><h3>{ru ? 'Введите свои цены' : 'Introduceți prețurile'}</h3><p>{ru ? 'Система ничего не придумывает и считает только по вашим данным.' : 'Sistemul nu inventează nimic și calculează doar după datele dvs.'}</p></article>
          <article><i>04</i><FileText size={22} /><h3>{ru ? 'Получите PDF' : 'Obțineți PDF-ul'}</h3><p>{ru ? 'Проверьте итог, добавьте компанию и скачайте документ для клиента.' : 'Verificați totalul, adăugați compania și descărcați documentul.'}</p></article>
        </div>
      </section>

    </main>
  );
}
