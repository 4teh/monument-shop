// src/data/products.ts

export interface Product {
  id: number;
  name: string;
  categoryId: string;
  price: number;
  description: string;
  color: string;
  fullDescription: string;
  images: string[];
  specifications: {
    height: string;
    width: string;
    depth: string;
    weight: string;
    material: string;
  };
}

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Пам\'ятник "Класика"',
    categoryId: 'granite',
    price: 15000,
    description: 'Гранітний пам\'ятник із класичним дизайном',
    color: 'bg-slate-800', // Змінив на темніший, щоб граніт виглядав реалістичніше
    fullDescription: 'Класичний гранітний пам\'ятник, виготовлений із найкращого габро. Лаконічний та строгий дизайн, який гармонійно виглядатиме на будь-якому місці поховання. Поверхня ідеально відполірована до дзеркального блиску.',
    images: [
      'https://via.placeholder.com/400x500?text=Класика+Вид+1',
      'https://via.placeholder.com/400x500?text=Класика+Вид+2',
      'https://via.placeholder.com/400x500?text=Класика+Вид+3',
    ],
    specifications: {
      height: '120 см',
      width: '60 см',
      depth: '20 см',
      weight: '350 кг',
      material: 'Граніт Габро',
    },
  },
  {
    id: 2,
    name: 'Пам\'ятник "Модерн"',
    categoryId: 'granite',
    price: 18000,
    description: 'Сучасний стиль із полірованого граніту',
    color: 'bg-gray-800',
    fullDescription: 'Сучасний дизайн з елементами мінімалізму. Вдало поєднує класичні форми з нестандартними рішеннями в обробці каменю. Відрізняється чіткими лініями та виразною геометрією.',
    images: [
      'https://via.placeholder.com/400x500?text=Модерн+Вид+1',
      'https://via.placeholder.com/400x500?text=Модерн+Вид+2',
      'https://via.placeholder.com/400x500?text=Модерн+Вид+3',
    ],
    specifications: {
      height: '130 см',
      width: '70 см',
      depth: '25 см',
      weight: '420 кг',
      material: 'Чорний граніт',
    },
  },
  {
    id: 3,
    name: 'Пам\'ятник "Елегія"',
    categoryId: 'marble',
    price: 22000,
    description: 'Витончений мармуровий пам\'ятник',
    color: 'bg-stone-200',
    fullDescription: 'Елегантний пам\'ятник із білого мармуру, доповнений художнім рельєфом. Світлий камінь символізує чистоту та світлу пам\'ять. Виглядає надзвичайно благородно та велично.',
    images: [
      'https://via.placeholder.com/400x500?text=Елегія+Вид+1',
      'https://via.placeholder.com/400x500?text=Елегія+Вид+2',
      'https://via.placeholder.com/400x500?text=Елегія+Вид+3',
    ],
    specifications: {
      height: '125 см',
      width: '65 см',
      depth: '22 см',
      weight: '300 кг',
      material: 'Італійський мармур',
    },
  },
  {
    id: 4,
    name: 'Пам\'ятник "Скорбота"',
    categoryId: 'marble',
    price: 25000,
    description: 'Мармур з ексклюзивним різьбленням',
    color: 'bg-slate-200',
    fullDescription: 'Мармуровий пам\'ятник зі складним скульптурним оздобленням. Кожна деталь виготовлена та відшліфована вручну нашими найкращими майстрами. Справжній шедевр монументального мистецтва.',
    images: [
      'https://via.placeholder.com/400x500?text=Скорбота+Вид+1',
      'https://via.placeholder.com/400x500?text=Скорбота+Вид+2',
      'https://via.placeholder.com/400x500?text=Скорбота+Вид+3',
    ],
    specifications: {
      height: '140 см',
      width: '75 см',
      depth: '28 см',
      weight: '480 кг',
      material: 'Світлий мармур',
    },
  },
  {
    id: 5,
    name: 'Пам\'ятник "Традиція"',
    categoryId: 'granite',
    price: 16500,
    description: 'Гранітний комплекс у традиційному стилі',
    color: 'bg-red-900', // Для червоного граніту (Лезниківський)
    fullDescription: 'Гранітний пам\'ятник, виконаний у традиційному стилі. Поєднання чорного габро та червоного граніту створює виразний контраст і підкреслює глибоку повагу до покійного.',
    images: [
      'https://via.placeholder.com/400x500?text=Традиція+Вид+1',
      'https://via.placeholder.com/400x500?text=Традиція+Вид+2',
      'https://via.placeholder.com/400x500?text=Традиція+Вид+3',
    ],
    specifications: {
      height: '128 см',
      width: '68 см',
      depth: '24 см',
      weight: '380 кг',
      material: 'Червоний граніт',
    },
  },
  {
    id: 6,
    name: 'Пам\'ятник "Вічність"',
    categoryId: 'marble',
    price: 28000,
    description: 'Преміальний мармур із хрестом',
    color: 'bg-white border-2 border-gray-200',
    fullDescription: 'Преміальний мармуровий пам\'ятник із різьбленим хрестом. Виготовлений із цільного масиву білого мармуру найвищої якості. Гідне свідчення вічної пам\'яті та безмежної любові.',
    images: [
      'https://via.placeholder.com/400x500?text=Вічність+Вид+1',
      'https://via.placeholder.com/400x500?text=Вічність+Вид+2',
      'https://via.placeholder.com/400x500?text=Вічність+Вид+3',
    ],
    specifications: {
      height: '150 см',
      width: '80 см',
      depth: '30 см',
      weight: '550 кг',
      material: 'Мармур "Sivec" (Греція)',
    },
  },
];