// Категории работ. Каждая работа: id, title, unit, price (за 1 единицу).
export const WORKS_CATEGORIES = [
  {
    id: 'cable',
    title: 'Подвес кабеля',
    works: [
        { id: 'cable-1', title: '2-ка плоская', unit: 'м', price: 10 },
        { id: 'cable-2', title: '8-ка плоская', unit: 'м', price: 15 },
        { id: 'cable-3', title: '8 трос дома', unit: 'м', price: 30 },
        { id: 'cable-4', title: '32 диэлектрик или трос столбы', unit: 'м', price: 20 },
        { id: 'cable-5', title: '32 трос дома', unit: 'м', price: 30 },
        { id: 'cable-6', title: 'Витая пара внутри помещения', unit: 'м', price: 30 },
        { id: 'cable-7', title: 'Монтаж коннектора RJ-45', unit: 'шт', price: 50 },
        { id: 'cable-8', title: 'Монтаж розетки и расшивка витой пары 8 жил', unit: 'шт', price: 50 },
        { id: 'cable-9', title: 'Витая пара внутри помещения в гофре + 30руб/м', unit: 'шт', price: 60 },
        { id: 'cable-10', title: 'Витая пара подключение нового клиента', unit: 'шт', price: 1000 },

    ],
  },
  {
    id: 'welding',
    title: 'Сварка',
    works: [
        { id: 'weld-1', title: 'Сварка в муфте/стоечный кросс/сплиттер', unit: 'шт', price: 100 },
        { id: 'weld-2', title: 'Полностью абон розетка (разделка кабеля, укладка, сварка)', unit: 'шт', price: 500 },
        { id: 'weld-3', title: 'Разделка и подготовка к сварке дополнительного одного кабеля в муфте', unit: 'шт', price: 500 },
        { id: 'weld-4', title: 'Полностью муфта типа МКО 8 волокон 2 плоских кабеля', unit: 'шт', price: 2000 },
        { id: 'weld-5', title: 'Полностью муфта типа МКОК 8 волокон 2 кабеля с тросом или стеклопрутком', unit: 'шт', price: 3000 },
        { id: 'weld-6', title: 'Полностью муфта типа МКОК 32 волокон 2 кабеля с тросом или стеклопрутком', unit: 'шт', price: 6000 },
        { id: 'weld-7', title: 'Установка и подключение сплитера к планке в муфте с проверкой и фиксацией уровня сигнала', unit: 'шт', price: 500 },
        { id: 'weld-8', title: 'Наведение порядка и др доп в муфте', unit: 'шт', price: 500 },
    ],
  },
  {
    id: 'connect',
    title: 'Подключение абонента',
    works: [
      { id: 'conn-1', title: 'Подключение абонента со сдачей сервиса включая подписание акта/договора со стороны абонента', unit: 'шт', price: 3000 },
      { id: 'conn-2', title: 'Подключение абонента без сдачи сервиса (результат - опт. розетка на стене, замер сигнала)', unit: 'шт', price: 2300 },
      { id: 'conn-3', title: 'Комплекс по сдачи сервиса (установка ONU + настройка роутера), включая подписание акта/договора со стороны абонента', unit: 'шт', price: 700 },
    ],
  },
];

// Плоский индекс: id работы -> { ...work, categoryId, categoryTitle }
const WORKS_INDEX = (() => {
  const map = {};
  for (const cat of WORKS_CATEGORIES) {
    for (const w of cat.works) {
      map[w.id] = { ...w, categoryId: cat.id, categoryTitle: cat.title };
    }
  }
  return map;
})();

export function getWorkById(id) {
  return WORKS_INDEX[id] ?? null;
}

export function getCategoryById(id) {
  return WORKS_CATEGORIES.find((c) => c.id === id) ?? null;
}

export default function WorksCatalogDummyScreen() {
  return null;
}