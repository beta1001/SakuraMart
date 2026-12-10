const Product = require('../models/Product');

const sampleProducts = [
  {
    sku: 'SKR-TEA-001',
    name: 'Uji Ceremonial Matcha Tin',
    japaneseName: '宇治抹茶',
    category: 'Matcha & Tea',
    price: 28.5,
    stock: 42,
    rating: 4.9,
    description: 'Stone-ground first-harvest Uji matcha with vibrant emerald color and smooth umami finish.',
    image: '/images/matcha.svg',
    featured: true,
    origin: 'Uji, Kyoto'
  },
  {
    sku: 'SKR-TEA-002',
    name: 'Sakura Sencha Loose Leaf',
    japaneseName: '桜煎茶',
    category: 'Matcha & Tea',
    price: 18.0,
    stock: 35,
    rating: 4.7,
    description: 'Spring green tea leaves delicately scented with pickled cherry blossom petals.',
    image: '/images/sakura-tea.svg',
    featured: true,
    origin: 'Shizuoka'
  },
  {
    sku: 'SKR-TEA-003',
    name: 'Kyoto Roasted Hojicha',
    japaneseName: '京ほうじ茶',
    category: 'Matcha & Tea',
    price: 15.5,
    stock: 50,
    rating: 4.6,
    description: 'Low-caffeine roasted green tea with warm caramel and toasted nutty notes.',
    image: '/images/matcha.svg',
    featured: false,
    origin: 'Kyoto'
  },
  {
    sku: 'SKR-CER-001',
    name: 'Mino Ware Sakura Chawan Bowl',
    japaneseName: '美濃焼 茶碗',
    category: 'Ceramics & Tableware',
    price: 39.0,
    stock: 18,
    rating: 4.9,
    description: 'Hand-glazed stoneware matcha bowl finished with a pale sakura pink crackle glaze.',
    image: '/images/ceramic-bowl.svg',
    featured: true,
    origin: 'Gifu Prefecture'
  },
  {
    sku: 'SKR-CER-002',
    name: 'Arita Porcelain Tea Cup Set',
    japaneseName: '有田焼 湯呑み',
    category: 'Ceramics & Tableware',
    price: 34.0,
    stock: 22,
    rating: 4.8,
    description: 'Pair of minimalist white porcelain yunomi cups adorned with subtle hand-painted petals.',
    image: '/images/ceramic-cup.svg',
    featured: false,
    origin: 'Saga Prefecture'
  },
  {
    sku: 'SKR-CER-003',
    name: 'Hinoki Wood Bento Box',
    japaneseName: '檜 弁当箱',
    category: 'Ceramics & Tableware',
    price: 44.0,
    stock: 14,
    rating: 4.7,
    description: 'Lightweight Japanese cypress lunch box with removable divider and elastic sakura band.',
    image: '/images/bento.svg',
    featured: false,
    origin: 'Nagano'
  },
  {
    sku: 'SKR-CER-004',
    name: 'Handcrafted Wakasa Chopsticks',
    japaneseName: '若狭塗 箸',
    category: 'Ceramics & Tableware',
    price: 16.0,
    stock: 60,
    rating: 4.6,
    description: 'Lacquered natural wood chopsticks with mother-of-pearl blossom inlay.',
    image: '/images/bento.svg',
    featured: false,
    origin: 'Fukui'
  },
  {
    sku: 'SKR-STA-001',
    name: 'Sakura Washi Fountain Notebook',
    japaneseName: '和紙ノート',
    category: 'Stationery',
    price: 21.0,
    stock: 48,
    rating: 4.8,
    description: 'Fountain-pen friendly Echizen washi paper notebook with thread-stitched lay-flat binding.',
    image: '/images/stationery.svg',
    featured: true,
    origin: 'Fukui'
  },
  {
    sku: 'SKR-STA-002',
    name: 'Kyoto Pigment Brush Pen Trio',
    japaneseName: '京筆ペンセット',
    category: 'Stationery',
    price: 14.5,
    stock: 55,
    rating: 4.5,
    description: 'Flexible nylon-tip brush pens in sumi black, sakura pink, and indigo blue.',
    image: '/images/stationery.svg',
    featured: false,
    origin: 'Kyoto'
  },
  {
    sku: 'SKR-STA-003',
    name: 'Mt. Fuji Washi Masking Tape Set',
    japaneseName: '富士山マスキングテープ',
    category: 'Stationery',
    price: 11.0,
    stock: 75,
    rating: 4.7,
    description: 'Set of four decorative masking tapes featuring seasonal sakura and Mt. Fuji motifs.',
    image: '/images/stationery.svg',
    featured: false,
    origin: 'Okayama'
  },
  {
    sku: 'SKR-SNK-001',
    name: 'Sakura Mochi Gift Box',
    japaneseName: '桜餅 詰合せ',
    category: 'Snacks & Sweets',
    price: 22.0,
    stock: 28,
    rating: 4.9,
    description: 'Soft pink glutinous rice cakes filled with smooth sweet red bean paste and wrapped in sakura leaf.',
    image: '/images/wagashi.svg',
    featured: true,
    origin: 'Tokyo'
  },
  {
    sku: 'SKR-SNK-002',
    name: 'Uji Matcha Langue de Chat',
    japaneseName: '抹茶ラングドシャ',
    category: 'Snacks & Sweets',
    price: 19.5,
    stock: 36,
    rating: 4.8,
    description: 'Crisp butter cookies layered with velvety white chocolate and stone-milled Uji matcha.',
    image: '/images/wagashi.svg',
    featured: false,
    origin: 'Kyoto'
  },
  {
    sku: 'SKR-SNK-003',
    name: 'Yuzu Citrus Gummy Drops',
    japaneseName: '柚子グミ',
    category: 'Snacks & Sweets',
    price: 9.5,
    stock: 90,
    rating: 4.5,
    description: 'Tangy aromatic jelly confections made with sun-ripened Kochi yuzu juice.',
    image: '/images/wagashi.svg',
    featured: false,
    origin: 'Kochi'
  },
  {
    sku: 'SKR-HOM-001',
    name: 'Kyoto Temple Sakura Incense',
    japaneseName: '京都 桜お香',
    category: 'Home & Wellness',
    price: 17.5,
    stock: 40,
    rating: 4.8,
    description: 'Low-smoke traditional stick incense blending sandalwood and gentle spring cherry blossom.',
    image: '/images/wellness.svg',
    featured: false,
    origin: 'Kyoto'
  },
  {
    sku: 'SKR-HOM-002',
    name: 'Hinoki & Yuzu Soy Candle',
    japaneseName: '檜と柚子キャンドル',
    category: 'Home & Wellness',
    price: 29.0,
    stock: 24,
    rating: 4.7,
    description: 'Clean-burning soy wax candle in a frosted ceramic jar with calming forest bath aroma.',
    image: '/images/wellness.svg',
    featured: false,
    origin: 'Kanazawa'
  },
  {
    sku: 'SKR-HOM-003',
    name: 'Noren Cherry Blossom Door Curtain',
    japaneseName: '桜のれん',
    category: 'Home & Wellness',
    price: 36.0,
    stock: 15,
    rating: 4.6,
    description: 'Woven cotton split doorway curtain dyed with minimalist falling sakura petals.',
    image: '/images/sakura-tea.svg',
    featured: false,
    origin: 'Kurashiki'
  }
];

async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(sampleProducts);
    console.log('Seeded SakuraMart database with ' + sampleProducts.length + ' sample products.');
  } else {
    console.log('SakuraMart products already present (' + count + ' items).');
  }
}

module.exports = { seedProductsIfEmpty, sampleProducts };
