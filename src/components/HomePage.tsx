import { ArrowRight, Check, FileText } from 'lucide-react';
import type { Category, LaunchPromotion, Locale, PdfExportOffer } from '../types';
import { CategoryMark } from './CategoryRail';

type Props = {
  categories: Category[];
  locale: Locale;
  onStart: () => void;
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

export function HomePage({ categories, locale, onStart, pdfOffer, launchPromotion }: Props) {
  const ru = locale === 'ru';
  const steps = ru
    ? [
        ['Объект', 'Тип и адрес'],
        ['Состав', 'Объёмы работ'],
        ['Цены', 'Ваши ставки'],
        ['Условия', 'Маржа и НДС'],
        ['PDF', 'Готовый документ'],
      ]
    : [
        ['Obiect', 'Tip și adresă'],
        ['Conținut', 'Volume de lucrări'],
        ['Prețuri', 'Tarifele dvs.'],
        ['Condiții', 'Marjă și TVA'],
        ['PDF', 'Document final'],
      ];

  return (
    <main className="home-page home-v3" id="top">
      <section className="home-v3-hero">
        <div className="home-v3-copy">
          <h1>
            {ru ? <>Считайте точно.<br /><em>Выглядите уверенно.</em></> : <>Calculați exact.<br /><em>Prezentați convingător.</em></>}
          </h1>
          <p>{ru
            ? 'Соберите объёмы, цены и условия в одну понятную смету.'
            : 'Adunați volumele, prețurile și condițiile într-un singur deviz clar.'}</p>
          <div className="home-v3-actions">
            <button type="button" onClick={onStart}>{ru ? 'Начать смету' : 'Începeți devizul'}<ArrowRight size={17} /></button>
            <span><Check size={14} />{ru ? 'Бесплатно до экспорта PDF' : 'Gratuit până la exportul PDF'}</span>
          </div>
        </div>

        <div className="home-v3-stage" aria-label={ru ? 'Пример создания сметы' : 'Exemplu de creare a devizului'}>
          <span className="home-v3-axis home-v3-axis-x">1240</span>
          <span className="home-v3-axis home-v3-axis-y">820</span>
          <article className="home-v3-board">
            <header>
              <span className="home-v3-file-icon"><FileText size={16} /></span>
              <div><small>{ru ? 'НОВАЯ СМЕТА' : 'DEVIZ NOU'}</small><strong>{ru ? 'Квартира / Chișinău' : 'Apartament / Chișinău'}</strong></div>
              <i><b />{ru ? 'сохранено' : 'salvat'}</i>
            </header>

            <nav className="home-v3-board-tabs" aria-label={ru ? 'Этапы сметы' : 'Etapele devizului'}>
              {steps.map(([title], index) => <span key={title} className={index === 1 ? 'active' : index === 0 ? 'done' : ''}><i>{String(index + 1).padStart(2, '0')}</i>{title}</span>)}
            </nav>

            <div className="home-v3-board-body">
              <div className="home-v3-board-heading">
                <div><small>02</small><strong>{ru ? 'Состав сметы' : 'Conținutul devizului'}</strong></div>
                <span>{ru ? '3 позиции' : '3 poziții'}</span>
              </div>
              <div className="home-v3-fields">
                <label><span>{ru ? 'Тип объекта' : 'Tip obiect'}</span><b>{ru ? 'Квартира' : 'Apartament'}</b></label>
                <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><b>Chișinău</b></label>
              </div>
              <div className="home-v3-lines">
                <div><i>01</i><span>{ru ? 'Подготовка стен' : 'Pregătirea pereților'}</span><b>58 м²</b></div>
                <div><i>02</i><span>{ru ? 'Штукатурные работы' : 'Lucrări de tencuire'}</span><b>58 м²</b></div>
                <div><i>03</i><span>{ru ? 'Финишная отделка' : 'Finisare finală'}</span><b>24 м²</b></div>
              </div>
              <footer>
                <span><small>{ru ? 'РАСЧЁТ' : 'CALCUL'}</small><b>{ru ? 'готов к ценам' : 'gata pentru prețuri'}</b></span>
              </footer>
            </div>
          </article>
          <div className="home-v3-total"><small>{ru ? 'ПРИМЕР ИТОГА' : 'EXEMPLU TOTAL'}</small><strong>48 620 <i>MDL</i></strong><span>{ru ? 'включая материалы' : 'materiale incluse'}</span></div>
        </div>
      </section>

      <section className="home-v3-categories" id="categories" aria-labelledby="home-categories-title">
        <header>
          <h2 id="home-categories-title">{ru ? 'Что считаем?' : 'Ce calculăm?'}</h2>
          <p>{ru
            ? `${categories.length} направлений — форма подстроится под задачу.`
            : `${categories.length} direcții — formularul se adaptează sarcinii.`}</p>
        </header>
        <div className="home-v3-category-grid">
          {categories.map((category, index) => (
            <article key={category.slug}>
              <span className="home-v3-category-mark">
                <CategoryMark slug={category.slug} />
              </span>
              <div className="home-v3-category-copy">
                <strong>{category.name}</strong>
                <small>{category.moduleCount} {ru ? 'мод.' : 'mod.'} · {category.fieldCount} {ru ? 'полей' : 'câmpuri'}</small>
              </div>
              <i>{String(index + 1).padStart(2, '0')}</i>
            </article>
          ))}
        </div>
      </section>

      <section className="home-v3-process" id="process">
        <header><h2>{ru ? 'От объекта до PDF.' : 'De la obiect la PDF.'}</h2></header>
        <ol>
          {steps.map(([title, caption], index) => (
            <li key={title}>
              <i>{String(index + 1).padStart(2, '0')}</i>
              <strong>{title}</strong>
              <span>{caption}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-v3-price" id="pricing">
        <div className="home-v3-price-copy">
          <h2>{ru ? 'Считайте бесплатно. Платите за результат.' : 'Calculați gratuit. Plătiți rezultatul.'}</h2>
          <p>{ru ? 'Оплата нужна только перед скачиванием готового PDF.' : 'Plata este necesară doar înainte de descărcarea PDF-ului final.'}</p>
        </div>
        <div className="home-v3-price-box">
          <div><span>{ru ? 'Готовый PDF' : 'PDF final'}</span><strong>{pdfOffer.pdfPriceMinor > 0 ? formatMinor(pdfOffer.pdfPriceMinor, pdfOffer, locale) : '—'}</strong></div>
          <div><span>{ru ? 'Ваш логотип и реквизиты' : 'Logo și datele companiei'}</span><strong>{pdfOffer.brandingPriceMinor > 0 ? `+${formatMinor(pdfOffer.brandingPriceMinor, pdfOffer, locale)}` : '—'}</strong></div>
          {launchPromotion?.active && <p><b>−{launchPromotion.discountPercent}%</b><span>{launchPromotion.code}</span><small>{ru ? `Осталось ${launchPromotion.remaining}` : `Au rămas ${launchPromotion.remaining}`}</small></p>}
        </div>
      </section>
    </main>
  );
}
