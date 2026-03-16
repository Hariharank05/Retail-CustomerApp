export interface DishPackItem {
  productId: string;
  quantity: number;
}

export interface PackSize {
  id: string;
  label: string;
  serves: string;
  weightGrams: number;
  weightLabel: string;
}

export const PACK_SIZES: PackSize[] = [
  { id: '250g',  label: 'Small',   serves: '2-3 people',           weightGrams: 250,  weightLabel: '250g' },
  { id: '500g',  label: 'Medium',  serves: '4-5 people',           weightGrams: 500,  weightLabel: '500g' },
  { id: '750g',  label: 'Regular', serves: '6-8 people',           weightGrams: 750,  weightLabel: '750g' },
  { id: '1kg',   label: 'Large',   serves: '10+ people / Hotel',   weightGrams: 1000, weightLabel: '1 kg' },
];

export const DEFAULT_PACK_SIZE = PACK_SIZES[1]; // Medium (500g)

export interface DishPack {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  tag?: string;
  items: DishPackItem[];
  serves: string;
  price: number; // Estimated pack price
}

export const DISH_PACKS: DishPack[] = [
  {
    id: 'pack_sambar',
    name: 'Sambar Pack',
    emoji: '\uD83C\uDF5B',
    description: 'All vegetables needed for a delicious South Indian sambar',
    color: '#FFF3E0',
    tag: 'Popular',
    serves: '4-5 people',
    price: 120,
    items: [
      { productId: '1', quantity: 1 },   // Tomato
      { productId: '4', quantity: 1 },   // Onion
      { productId: '7', quantity: 1 },   // Carrot
      { productId: '21', quantity: 1 },  // Brinjal
      { productId: '20', quantity: 1 },  // Drumstick / Cucumber
      { productId: '13', quantity: 1 },  // Potato
    ],
  },
  {
    id: 'pack_biryani',
    name: 'Biryani Veggie Pack',
    emoji: '\uD83C\uDF5A',
    description: 'Fresh vegetables for a flavorful biryani preparation',
    color: '#E8F5E9',
    tag: 'Best Seller',
    serves: '4-5 people',
    price: 110,
    items: [
      { productId: '1', quantity: 1 },   // Tomato
      { productId: '4', quantity: 1 },   // Onion
      { productId: '7', quantity: 1 },   // Carrot
      { productId: '13', quantity: 1 },  // Potato
      { productId: '19', quantity: 1 },  // Capsicum
      { productId: '22', quantity: 1 },  // Cauliflower
    ],
  },
  {
    id: 'pack_fish_gravy',
    name: 'Fish Gravy Pack',
    emoji: '\uD83D\uDC1F',
    description: 'Essential vegetables for a tasty fish curry gravy',
    color: '#E3F2FD',
    serves: '3-4 people',
    price: 90,
    items: [
      { productId: '1', quantity: 1 },   // Tomato
      { productId: '4', quantity: 1 },   // Onion
      { productId: '19', quantity: 1 },  // Capsicum
      { productId: '10', quantity: 1 },  // Spinach (for greens)
    ],
  },
  {
    id: 'pack_mutton_gravy',
    name: 'Mutton Gravy Pack',
    emoji: '\uD83C\uDF56',
    description: 'Vegetables & aromatics for rich mutton curry',
    color: '#FCE4EC',
    serves: '4-5 people',
    price: 100,
    items: [
      { productId: '1', quantity: 1 },   // Tomato
      { productId: '4', quantity: 2 },   // Onion x2
      { productId: '13', quantity: 1 },  // Potato
      { productId: '7', quantity: 1 },   // Carrot
    ],
  },
  {
    id: 'pack_poriyal',
    name: 'Poriyal Mix Pack',
    emoji: '\uD83E\uDD57',
    description: 'Assorted vegetables for South Indian stir-fry dishes',
    color: '#F1F8E9',
    serves: '3-4 people',
    price: 95,
    items: [
      { productId: '19', quantity: 1 },  // Capsicum
      { productId: '7', quantity: 1 },   // Carrot
      { productId: '22', quantity: 1 },  // Cauliflower
      { productId: '10', quantity: 1 },  // Spinach
    ],
  },
  {
    id: 'pack_fruit_salad',
    name: 'Fruit Salad Pack',
    emoji: '\uD83C\uDF53',
    description: 'Fresh seasonal fruits for a healthy fruit salad',
    color: '#FFF8E1',
    tag: 'Healthy',
    serves: '3-4 people',
    price: 180,
    items: [
      { productId: '11', quantity: 1 },  // Apple
      { productId: '2', quantity: 1 },   // Banana
      { productId: '8', quantity: 1 },   // Orange
      { productId: '23', quantity: 1 },  // Mango
      { productId: '24', quantity: 1 },  // Grapes
      { productId: '61', quantity: 1 },  // Pomegranate
    ],
  },
  {
    id: 'pack_fruit_juice',
    name: 'Juice Fruits Pack',
    emoji: '\uD83E\uDD64',
    description: 'Best fruits for fresh homemade juices & smoothies',
    color: '#E8EAF6',
    serves: '4-5 glasses',
    price: 160,
    items: [
      { productId: '8', quantity: 2 },   // Orange x2
      { productId: '25', quantity: 1 },  // Watermelon
      { productId: '23', quantity: 1 },  // Mango
      { productId: '61', quantity: 1 },  // Pomegranate
    ],
  },
];
