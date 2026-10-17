import type { Locale } from './types';

const messages = {
  ru: {
    launchOffer: 'Launch Offer', remainingPromo: 'Осталось {remaining} из {limit}', promoCode: 'Промокод', applyPromo: 'Применить', applyingPromo: 'Проверка', promoRequired: 'Введите промокод.', cost: 'Стоимость', totalPay: 'Итого',
    faq: 'FAQ', contacts: 'Контакты', faqTitle: 'Частые вопросы', faqIntro: 'Коротко о расчёте, ценах, сохранении данных и PDF.',
    faqCalculationQ: 'Как формируется смета?', faqCalculationA: 'Вы выбираете состав работ и указываете реальные объёмы. Система собирает позиции и считает итог по введённым вами ценам, наценке, резерву и НДС.',
    faqPricesQ: 'Откуда берутся цены?', faqPricesA: 'Готовых скрытых расценок нет. Цену за единицу каждой выбранной работы или материала указывает сметчик. Пустая цена не подменяется случайным значением.',
    faqEmptyQ: 'Почему итог равен нулю?', faqEmptyA: 'Проверьте, выбраны ли нужные работы, заполнены ли их объёмы и цены сметчика. Неактивные работы и поля с нулевым объёмом в расчёт не входят.',
    faqStorageQ: 'Где хранится мой черновик?', faqStorageA: 'Черновик сохраняется локально только в этом браузере. Очистка данных сайта или нажатие «Очистить черновик» удалит его.',
    faqPdfQ: 'Как получить PDF?', faqPdfA: 'После подтверждения оплаты становится доступен PDF. Название и логотип компании можно добавить как отдельную опцию; доступ к документу выдаёт сервер.',
    contactsTitle: 'Контакты', contactsIntro: 'По вопросам расчёта, PDF и работе сервиса напишите в поддержку.', supportEmail: 'Электронная почта',
    contactNotConfigured: 'Контакт ещё не настроен', contactReply: 'В сообщении укажите категорию сметы и кратко опишите вопрос. Не отправляйте персональные данные клиента.', contactDevNote: 'Адрес поддержки пока не задан. Укажите его в настройках сервиса перед публичным запуском.',
    estimate: 'Смета', calculator: 'Калькулятор', privacy: 'Конфиденциальность',
    open: 'Открытый расчёт без регистрации', categories: 'Категории', search: 'Поиск категории',
    parameters: 'Параметры работ', modules: 'Состав работ', rooms: 'Помещения', addRoom: 'Добавить помещение',
    room: 'Помещение', width: 'Ширина', length: 'Длина', area: 'Площадь', delete: 'Удалить',
    conditions: 'Условия расчёта', access: 'Доступ', urgency: 'Срочность', floor: 'Этаж',
    margin: 'Наценка', reserve: 'Резерв', vat: 'НДС', materials: 'Материалы в расчёте',
    customPricing: 'Своя цена', additionalSettings: 'Дополнительные параметры', customSqm: 'Работа за м²', customTotal: 'Фиксированная стоимость работ',
    customDuration: 'Срок сдачи — указывает сметчик', days: 'дн.',
    completeness: 'Полнота сметы', ready: 'Готова', review: 'Нужна проверка', draft: 'Черновик',
    missingData: 'Не заполнено', priceBasis: 'Объёмы системы · цены сметчика',
    easy: 'Обычный', medium: 'Сложный', difficult: 'Очень сложный', normal: 'Обычная', urgent: 'Срочно', emergency: 'Аварийно',
    total: 'Итого', labor: 'Работы', material: 'Материалы', subtotal: 'Подытог', print: 'Скачать PDF', preparingPdf: 'Подготовка PDF', pdfError: 'Не удалось создать PDF',
    reference: 'Справочная база', estimatorRates: 'Цены сметчика', recalculating: 'Пересчёт', empty: 'Укажите параметры работ',
    noResults: 'Для выбранных параметров позиции не сформированы.', quantity: 'Количество', price: 'Цена', sum: 'Сумма',
    preliminary: 'Предварительный расчёт', retry: 'Повторить', apiError: 'Расчёт временно недоступен',
    localOnly: 'Черновик хранится только на этом устройстве', noCookies: 'Без cookies и аналитики',
    privacyTitle: 'Политика конфиденциальности', privacyBody: 'Сервис работает без регистрации. Введённые параметры отправляются в API только для расчёта, не сохраняются в базе и не используются для рекламы. Черновик хранится локально в браузере. Технические журналы сервера могут содержать IP-адрес, время запроса и код ответа и удаляются по регламенту безопасности. Не вводите имена, телефоны, адреса и другие персональные данные в текстовые поля.',
    rights: 'Для запроса об информации или удалении технических данных используйте контакт оператора, опубликованный перед публичным запуском. Политика подготовлена с учётом Закона Республики Молдова №195/2024.',
    disclaimer: 'Объёмы рассчитывает система, цены вводит сметчик. Перед выдачей клиенту проверьте состав и фактические условия работ.',
    close: 'Закрыть', load: 'Загрузка', clear: 'Очистить черновик', other: 'Дополнительно', yes: 'Да', no: 'Нет',
    pdfBranding: 'Фирменный PDF', companyName: 'Название компании', companyNamePlaceholder: 'Например, Строй Мастер',
    uploadLogo: 'Добавить логотип', removeLogo: 'Удалить',
    logoError: 'Используйте PNG или JPG до 2 МБ.', paidMock: 'Оплачено',
    mockPaymentNote: 'Тестовая оплата подтверждена. Фирменный PDF доступен для скачивания.',
    paymentSoon: 'Онлайн-оплата скоро будет доступна.', paymentSoonShort: 'Оплата скоро',
    brandedPdf: 'Фирменный PDF',
    estimatorPrices: 'Цены сметчика', estimatorPricesHelp: 'Укажите вашу цену за единицу для каждой выбранной работы. Система рассчитывает объёмы, но не подставляет скрытые расценки.',
    pdfDocument: 'PDF-документ', checkoutSubtitle: 'Смета, готовая к отправке клиенту', brandingShort: 'брендинг', payTest: 'Оплатить', processingPayment: 'Обработка оплаты', fillPricesFirst: 'Сначала заполните цены', calculationLocked: 'Продолжение расчёта после оплаты',
  },
  ro: {
    launchOffer: 'Launch Offer', remainingPromo: 'Au rămas {remaining} din {limit}', promoCode: 'Cod promoțional', applyPromo: 'Aplică', applyingPromo: 'Verificare', promoRequired: 'Introduceți codul promoțional.', cost: 'Cost', totalPay: 'Total',
    faq: 'FAQ', contacts: 'Contacte', faqTitle: 'Întrebări frecvente', faqIntro: 'Pe scurt despre calcul, prețuri, păstrarea datelor și PDF.',
    faqCalculationQ: 'Cum se formează devizul?', faqCalculationA: 'Selectați lucrările și indicați cantitățile reale. Sistemul formează pozițiile și calculează totalul folosind prețurile, marja, rezerva și TVA-ul introduse.',
    faqPricesQ: 'De unde provin prețurile?', faqPricesA: 'Nu există tarife ascunse. Devizierul indică prețul unitar pentru fiecare lucrare sau material selectat. Un preț necompletat nu este înlocuit cu o valoare aleatorie.',
    faqEmptyQ: 'De ce totalul este zero?', faqEmptyA: 'Verificați dacă ați selectat lucrările necesare și ați completat cantitățile și prețurile devizierului. Lucrările inactive și cantitățile zero nu intră în calcul.',
    faqStorageQ: 'Unde se păstrează schița?', faqStorageA: 'Schița se păstrează local numai în acest browser. Ștergerea datelor site-ului sau apăsarea butonului „Șterge schița” o va elimina.',
    faqPdfQ: 'Cum obțin documentul PDF?', faqPdfA: 'PDF-ul devine disponibil după confirmarea plății. Denumirea și logotipul companiei pot fi adăugate separat, iar accesul la document este acordat de server.',
    contactsTitle: 'Contacte', contactsIntro: 'Pentru întrebări despre calcul, PDF sau funcționarea serviciului, scrieți echipei de suport.', supportEmail: 'Poștă electronică',
    contactNotConfigured: 'Contactul nu este configurat', contactReply: 'Indicați categoria devizului și descrieți pe scurt întrebarea. Nu trimiteți datele personale ale clientului.', contactDevNote: 'Adresa de suport nu este configurată. Setați-o în configurația serviciului înainte de lansarea publică.',
    estimate: 'Deviz', calculator: 'Calculator', privacy: 'Confidențialitate',
    open: 'Calcul public fără înregistrare', categories: 'Categorii', search: 'Caută categoria',
    parameters: 'Parametrii lucrării', modules: 'Componența lucrării', rooms: 'Încăperi', addRoom: 'Adaugă încăpere',
    room: 'Încăpere', width: 'Lățime', length: 'Lungime', area: 'Suprafață', delete: 'Șterge',
    conditions: 'Condiții de calcul', access: 'Acces', urgency: 'Urgență', floor: 'Etaj',
    margin: 'Marjă', reserve: 'Rezervă', vat: 'TVA', materials: 'Materiale incluse',
    customPricing: 'Preț propriu', additionalSettings: 'Parametri suplimentari', customSqm: 'Manoperă per m²', customTotal: 'Cost fix manoperă',
    customDuration: 'Termen de predare — indicat de devizier', days: 'zile',
    completeness: 'Completarea devizului', ready: 'Pregătit', review: 'Necesită verificare', draft: 'Schiță',
    missingData: 'Date lipsă', priceBasis: 'Cantități calculate · prețuri de la devizier',
    easy: 'Normal', medium: 'Dificil', difficult: 'Foarte dificil', normal: 'Normală', urgent: 'Urgent', emergency: 'Avarie',
    total: 'Total', labor: 'Manoperă', material: 'Materiale', subtotal: 'Subtotal', print: 'Descarcă PDF', preparingPdf: 'Pregătire PDF', pdfError: 'PDF-ul nu a putut fi creat',
    reference: 'Bază orientativă', estimatorRates: 'Prețurile devizierului', recalculating: 'Recalculare', empty: 'Completați parametrii lucrării',
    noResults: 'Nu au fost generate poziții pentru parametrii selectați.', quantity: 'Cantitate', price: 'Preț', sum: 'Sumă',
    preliminary: 'Calcul preliminar', retry: 'Reîncearcă', apiError: 'Calculul este temporar indisponibil',
    localOnly: 'Schița se păstrează doar pe acest dispozitiv', noCookies: 'Fără cookies și analytics',
    privacyTitle: 'Politica de confidențialitate', privacyBody: 'Serviciul funcționează fără înregistrare. Parametrii introduși sunt trimiși către API numai pentru calcul, nu sunt salvați în baza de date și nu sunt utilizați pentru publicitate. Schița se păstrează local în browser. Jurnalele tehnice pot conține adresa IP, ora și codul răspunsului și sunt șterse conform politicii de securitate. Nu introduceți nume, telefoane, adrese sau alte date personale în câmpurile text.',
    rights: 'Pentru solicitări privind informațiile sau ștergerea datelor tehnice, utilizați contactul operatorului publicat înainte de lansarea în producție. Politica este pregătită în conformitate cu Legea Republicii Moldova nr. 195/2024.',
    disclaimer: 'Cantitățile sunt calculate de sistem, iar prețurile sunt introduse de devizier. Verificați lucrările și condițiile reale înainte de predare.',
    close: 'Închide', load: 'Se încarcă', clear: 'Șterge schița', other: 'Suplimentar', yes: 'Da', no: 'Nu',
    pdfBranding: 'PDF personalizat', companyName: 'Denumirea companiei', companyNamePlaceholder: 'De exemplu, Construct Master',
    uploadLogo: 'Adaugă logotip', removeLogo: 'Șterge',
    logoError: 'Folosiți PNG sau JPG de până la 2 MB.', paidMock: 'Achitat',
    mockPaymentNote: 'Plata de test este confirmată. PDF-ul personalizat poate fi descărcat.',
    paymentSoon: 'Plata online va fi disponibilă în curând.', paymentSoonShort: 'Plata în curând',
    brandedPdf: 'PDF personalizat',
    estimatorPrices: 'Prețurile devizierului', estimatorPricesHelp: 'Indicați prețul dvs. pe unitate pentru fiecare lucrare selectată. Sistemul calculează cantitățile fără tarife ascunse.',
    pdfDocument: 'Document PDF', checkoutSubtitle: 'Deviz pregătit pentru client', brandingShort: 'personalizare', payTest: 'Achită', processingPayment: 'Procesarea plății', fillPricesFirst: 'Completați mai întâi prețurile', calculationLocked: 'Continuarea calculului după plată',
  },
} as const;

export type MessageKey = keyof typeof messages.ru;
export const getMessages = (locale: Locale): Record<MessageKey, string> => messages[locale];

const optionLabels: Record<Locale, Record<string, string>> = {
  ru: {
    apartment: 'Квартира', house: 'Дом', commercial: 'Коммерческое помещение',
    yes: 'Да', no: 'Нет', standard: 'Стандарт', premium: 'Премиум', economy: 'Эконом',
    easy: 'Обычный', medium: 'Сложный', difficult: 'Очень сложный',
    normal: 'Обычная', urgent: 'Срочно', emergency: 'Аварийно',
    new: 'Новое', existing: 'Существующее', partial: 'Частично', full: 'Полностью',
    gable: 'Двускатная', hip: 'Вальмовая', shed: 'Односкатная',
    rectangle: 'Прямоугольная', 'l-shape': 'Г-образная', 't-shape': 'Т-образная', 'u-shape': 'П-образная', complex: 'Сложная',
    metal_tile: 'Металлочерепица', ceramic_tile: 'Керамическая черепица', bituminous_shingle: 'Битумная черепица',
    standing_seam: 'Фальцевая кровля', ondulin: 'Ондулин', other: 'Другое',
    yard: 'Частный двор / придомовая территория',
    pedestrian: 'Пешеходная дорожка / тротуар',
    parking: 'Парковка / въезд для авто',
    anticondens: 'Антиконденсатная', diffusion: 'Диффузионная', superdiffusion: 'Супердиффузионная',
  },
  ro: {
    yard: 'Curte rezidențială',
    pedestrian: 'Alee pietonală',
    parking: 'Parcare / acces auto',
    apartment: 'Apartament', house: 'Casă', commercial: 'Spațiu comercial',
    yes: 'Da', no: 'Nu', standard: 'Standard', premium: 'Premium', economy: 'Economic',
    easy: 'Normal', medium: 'Dificil', difficult: 'Foarte dificil',
    normal: 'Normală', urgent: 'Urgent', emergency: 'Avarie',
    new: 'Nou', existing: 'Existent', partial: 'Parțial', full: 'Complet',
    gable: 'Două ape', hip: 'Patru ape', shed: 'O singură apă',
    rectangle: 'Dreptunghiulară', 'l-shape': 'Formă L', 't-shape': 'Formă T', 'u-shape': 'Formă U', complex: 'Complexă',
    metal_tile: 'Țiglă metalică', ceramic_tile: 'Țiglă ceramică', bituminous_shingle: 'Șindrilă bituminoasă',
    standing_seam: 'Tablă fălțuită', ondulin: 'Ondulin', other: 'Alt tip',
    anticondens: 'Anticondens', diffusion: 'Difuzie', superdiffusion: 'Superdifuzie',
  },
};

export function optionLabel(value: string, locale: Locale): string {
  const direct = optionLabels[locale][value];
  if (direct) return direct;
  return value.replace(/[_-]+/g, ' ').replace(/^./, (char) => char.toUpperCase());
}

export function formatWarning(
  warning: { key: string; message: string; params?: Record<string, string | number> },
  locale: Locale,
): string {
  if (locale === 'ro') return warning.message;
  const p = warning.params ?? {};
  switch (warning.key) {
    case 'paverSupplyDeficit':
      return `Заказанная брусчатка (${p.supply ?? ''} м²) меньше площади укладки (${p.area ?? ''} м²). Проверьте количество в предложении поставщика.`;
    case 'bordersMissingConcrete':
      return `Для установки бордюров (${p.borders ?? ''} м) рекомендуется предусмотреть бетонный замок (ориентир 0.02–0.03 м³ на 1 м).`;
    case 'gravelSupplyBelowCompacted':
      return `Щебня заказано ${p.supply ?? ''} м³, но в уплотнённом слое указано ${p.compacted ?? ''} м³. Проверьте коэффициент уплотнения поставщика.`;
    case 'subgradeAreaBelowPaving':
      return `Подготовлено ${p.subgrade ?? ''} м² основания при ${p.paving ?? ''} м² укладки. Проверьте объёмы земляных работ.`;
    case 'finalCompactionBelowPaving':
      return `Финишное уплотнение указано для ${p.compacted ?? ''} м² из ${p.paving ?? ''} м² укладки.`;
    case 'pavingDoubleMaterialRisk':
      return 'Указана и оферта на брусчатку (MDL), и площадь к заказу в m². Используйте либо цену за m², либо сумму оферты — не оба способа сразу.';
    case 'pavingRepeatedZoneQuantity':
      return `Одинаковое количество в нескольких зонах будет просуммировано: ${p.keys ?? ''}. Для общего итога укажите объём один раз.`;
    case 'pavingConflictingBaseLayers':
      return `Бетонное основание вместе со щебнем/песком в одной зоне — проверьте технологию: ${p.zones ?? ''}.`;
    case 'supplierQuotesMissing':
      return 'В смете есть позиции, требующие актуального предложения от поставщика.';
    case 'estimatorPricesMissing':
      return 'Заполните расценки сметчика для выбранных позиций для формирования точного итога.';
    default:
      return warning.message;
  }
}
