// src/constants.js

// ОНОВЛЕНО: Кольори тепер відповідають палітрі Material You
export const priorityLevels = [
  { name: 'Без пріоритету', value: 'none', color: 'text-onSurface', bg: '' },
  { name: 'Низький', value: 'low', color: 'text-onPrimaryContainer', bg: 'bg-primaryContainer' },
  { name: 'Середній', value: 'medium', color: 'text-onTertiaryContainer', bg: 'bg-tertiaryContainer' },
  { name: 'Високий', value: 'high', color: 'text-onErrorContainer', bg: 'bg-errorContainer' },
];

export const orderStatuses = [
  'Прийнято',
  'В ремонті',
  'Очікує запчастини',
  'Готово до видачі',
  'Видано',
  'Відмова',
  'Не підлягає ремонту'
];

export const allOrderColumns = [
    { key: 'priority', label: 'Пріоритет', defaultVisible: true },
    { key: 'order_num', label: 'Номер замовлення', defaultVisible: true },
    { key: 'created_at', label: 'Дата', defaultVisible: true },
    { key: 'client', label: 'Клієнт', defaultVisible: true },
    { key: 'manufacturer', label: 'Пристрій', defaultVisible: true },
    { key: 'issue_description', label: 'Несправність', defaultVisible: true },
    { key: 'cost', label: 'Вартість', defaultVisible: false },
    { key: 'status', label: 'Статус', defaultVisible: true },
];
