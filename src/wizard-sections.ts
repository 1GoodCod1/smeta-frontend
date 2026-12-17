import type { Locale } from './types';

const SECTIONS: Record<string, Record<Locale, string[]>> = {
  santehnika: { ru: ['Объект', 'Помещения', 'Трассы', 'Сдача', 'Проверка'], ro: ['Obiect', 'Încăperi', 'Trasee', 'Predare', 'Verificare'] },
  elektrika: { ru: ['Объект', 'Помещения', 'Кабель', 'Линии и щит', 'Проверка'], ro: ['Obiect', 'Încăperi', 'Cablu', 'Circuite și tablou', 'Verificare'] },
  clima: { ru: ['Объект', 'Системы', 'Маршруты', 'Сдача', 'Проверка'], ro: ['Obiect', 'Sisteme', 'Trasee', 'Predare', 'Verificare'] },
  'lucrari-finisaj': { ru: ['Объект', 'Помещения', 'Комплекты', 'Работы', 'Проверка'], ro: ['Obiect', 'Încăperi', 'Seturi', 'Lucrări', 'Verificare'] },
  acoperis: { ru: ['Объект', 'Зоны и замеры', 'Примеры', 'Позиции', 'Проверка'], ro: ['Obiect', 'Zone și măsurători', 'Exemple', 'Poziții', 'Verificare'] },
  fatade: { ru: ['Объект', 'Зоны и замеры', 'Система', 'Работы', 'Проверка'], ro: ['Obiect', 'Zone și măsurători', 'Sistem', 'Lucrări', 'Verificare'] },
  'okna-dveri': { ru: ['Объект', 'Изделия', 'Спецификация', 'Работы', 'Проверка'], ro: ['Obiect', 'Produse', 'Specificație', 'Lucrări', 'Verificare'] },
  'it-hardware': { ru: ['Объект', 'Устройства', 'Комплектация', 'Работы', 'Проверка'], ro: ['Obiect', 'Echipamente', 'Componente', 'Servicii', 'Verificare'] },
  'it-web': { ru: ['Объект', 'Объём', 'Расходы', 'Сдача', 'Проверка'], ro: ['Obiect', 'Volum', 'Costuri', 'Predare', 'Verificare'] },
  'panouri-solare': { ru: ['Объект', 'Зоны и замеры', 'Примеры', 'Позиции и сдача', 'Проверка'], ro: ['Obiect', 'Zone și măsurători', 'Exemple', 'Poziții și predare', 'Verificare'] },
  constructii: { ru: ['Объект', 'Примеры', 'Позиции', 'Документы и оплата', 'Проверка'], ro: ['Obiect', 'Exemple', 'Poziții', 'Documente & plăți', 'Verificare'] },
  pavaj: { ru: ['Объект', 'Зоны и замеры', 'Примеры', 'Объёмы и сдача', 'Проверка'], ro: ['Obiect', 'Zone și măsurători', 'Exemple', 'Cantități și predare', 'Verificare'] },
};

export function compositionSectionLabels(slug: string, locale: Locale): string[] {
  return SECTIONS[slug]?.[locale] ?? [];
}
