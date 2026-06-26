import padImage from "../assets/images/p1.png";
import budsImage from "../assets/images/p2.png";
import watchImage from "../assets/images/p3.png";
import chargerImage from "../assets/images/p4.png";

export const newArrivals = [
  {
    id: 1,
    name: 'PhoneXio Pad Gen 4',
    tag: 'Accelerated',
    tagColor: 'cyan',
    price: 899,
    image: padImage,
    large: true,
  },
  {
    id: 2,
    name: 'PhoneXio Buds Pro',
    tag: 'Audio',
    tagColor: 'purple',
    price: 199,
    image: budsImage,
    large: false,
  },
  {
    id: 3,
    name: 'PhoneXio Watch S',
    tag: null,
    tagColor: null,
    price: 249,
    image: watchImage,
    large: false,
  },
  {
    id: 4,
    name: 'PhoneXio Hyper-Core Charger',
    tag: 'New',
    tagColor: 'cyan',
    price: 49,
    image: chargerImage,
    large: false,
  },
]

export const ecosystems = [
  { id: 1, name: 'Computing', count: 24, emoji: '💻' },
  { id: 2, name: 'Mobile', count: 12, emoji: '📱' },
  { id: 3, name: 'Audio', count: 18, emoji: '🎧' },
  { id: 4, name: 'Home Tech', count: 31, emoji: '🏠' },
]

export const features = [
  {
    id: 1,
    icon: '🚚',
    title: 'Global Shipping',
    desc: 'Free on orders over $99',
  },
  {
    id: 2,
    icon: '🔒',
    title: 'Secure PhoneXio',
    desc: '256-bit encrypted checkout',
  },
  {
    id: 3,
    icon: '✅',
    title: '2-Year Warranty',
    desc: 'Standard on all flagship devices',
  },
  {
    id: 4,
    icon: '🎧',
    title: 'PhoneXio Support',
    desc: '24/7 technical assistance',
  },
]

// ── Product detail helper ─────────────────────────────────────────────────────
const sharedDetail = (overrides = {}) => ({
  badge: 'New Arrival',
  description:
    'Engineered for professionals who demand extreme performance and aesthetic perfection. The pinnacle of mobile engineering.',
  colors: [
    { name: 'Deep Slate', hex: '#1e2a3a' },
    { name: 'Silver', hex: '#c8cdd4' },
    { name: 'Midnight Blue', hex: '#1a2a6c' },
  ],
  storageOptions: ['256GB', '512GB', '1TB'],
  specs: [
    { icon: '⚡', label: 'Chip', value: 'X15 Bionic' },
    { icon: '📷', label: 'Camera', value: '200MP' },
    { icon: '🔋', label: 'Battery', value: '48 Hours' },
    { icon: '📶', label: 'Network', value: 'Ultra 5G' },
  ],
  reviews: [
    {
      id: 1,
      initials: 'JD',
      name: 'Julian D.',
      verified: true,
      rating: 5,
      text: 'The camera quality is absolutely insane. I use it for professional b-roll and it holds up perfectly against my mirrorless camera. The Deep Slate finish is pure luxury.',
    },
    {
      id: 2,
      initials: 'SM',
      name: 'Sarah M.',
      verified: true,
      rating: 5,
      text: "Battery life is the best I've ever experienced. I go two full days without thinking about a charger even with heavy navigation and streaming use.",
    },
    {
      id: 3,
      initials: 'AK',
      name: 'Alex K.',
      verified: true,
      rating: 4,
      text: 'Stunning display. The 120Hz refresh rate makes every interaction feel buttery smooth. A bit heavy, but you can feel the build quality.',
    },
  ],
  reviewCount: 1240,
  avgRating: 4.8,
  ...overrides,
})

// ── Explore / Products page data ──────────────────────────────────────────────
export const allProducts = [
  {
    id: 101,
    brand: 'Apple',
    name: 'iPhone 15 Pro',
    badge: 'New Arrival',
    badgeColor: 'cyan',
    rating: 4.9,
    highlight: 'A17 Pro Chip',
    price: 999,
    originalPrice: null,
    image: null,
    detail: sharedDetail({
      name: 'iPhone 15 Pro',
      price: 999,
      originalPrice: null,
      badge: 'New Arrival',
      specs: [
        { icon: '⚡', label: 'Chip', value: 'A17 Pro' },
        { icon: '📷', label: 'Camera', value: '48MP ProRAW' },
        { icon: '🔋', label: 'Battery', value: '29 Hours' },
        { icon: '📶', label: 'Network', value: 'Ultra 5G' },
      ],
    }),
  },
  {
    id: 102,
    brand: 'Samsung',
    name: 'Galaxy S24 Ultra',
    badge: '5G Expert',
    badgeColor: 'purple',
    rating: 4.8,
    highlight: 'S-Pen Included',
    price: 1299,
    originalPrice: null,
    image: null,
    detail: sharedDetail({
      name: 'Galaxy S24 Ultra',
      price: 1299,
      originalPrice: 1499,
      badge: '5G Expert',
      specs: [
        { icon: '⚡', label: 'Chip', value: 'Snapdragon 8 Gen 3' },
        { icon: '📷', label: 'Camera', value: '200MP' },
        { icon: '🔋', label: 'Battery', value: '48 Hours' },
        { icon: '📶', label: 'Network', value: 'Ultra 5G' },
      ],
    }),
  },
  {
    id: 103,
    brand: 'Google',
    name: 'Pixel 8 Pro',
    badge: null,
    badgeColor: null,
    rating: 4.7,
    highlight: 'AI-Enhanced Camera',
    price: 899,
    originalPrice: null,
    image: null,
    detail: sharedDetail({
      name: 'Pixel 8 Pro',
      price: 899,
      originalPrice: null,
      badge: null,
      specs: [
        { icon: '⚡', label: 'Chip', value: 'Google Tensor G3' },
        { icon: '📷', label: 'Camera', value: '50MP AI Cam' },
        { icon: '🔋', label: 'Battery', value: '36 Hours' },
        { icon: '📶', label: 'Network', value: 'Ultra 5G' },
      ],
    }),
  },
  {
    id: 104,
    brand: 'OnePlus',
    name: 'OnePlus 12',
    badge: 'Sale 20%',
    badgeColor: 'red',
    rating: 4.6,
    highlight: '80W Fast Charge',
    price: 639,
    originalPrice: 799,
    image: null,
    detail: sharedDetail({
      name: 'OnePlus 12',
      price: 639,
      originalPrice: 799,
      badge: 'Sale 20%',
      specs: [
        { icon: '⚡', label: 'Chip', value: 'Snapdragon 8 Gen 3' },
        { icon: '📷', label: 'Camera', value: '50MP Hasselblad' },
        { icon: '🔋', label: 'Battery', value: '100W Charge' },
        { icon: '📶', label: 'Network', value: 'Ultra 5G' },
      ],
    }),
  },
  {
    id: 105,
    brand: 'Samsung',
    name: 'Galaxy Z Fold 5',
    badge: null,
    badgeColor: null,
    rating: 4.5,
    highlight: 'Foldable Screen',
    price: 1799,
    originalPrice: null,
    image: null,
    detail: sharedDetail({
      name: 'Galaxy Z Fold 5',
      price: 1799,
      originalPrice: null,
      badge: null,
      specs: [
        { icon: '⚡', label: 'Chip', value: 'Snapdragon 8 Gen 2' },
        { icon: '📱', label: 'Display', value: '7.6" Foldable' },
        { icon: '🔋', label: 'Battery', value: '4400mAh' },
        { icon: '📶', label: 'Network', value: 'Ultra 5G' },
      ],
    }),
  },
  {
    id: 106,
    brand: 'Apple',
    name: 'iPhone 15',
    badge: null,
    badgeColor: null,
    rating: 4.8,
    highlight: 'Pastel Finishes',
    price: 799,
    originalPrice: null,
    image: null,
    detail: sharedDetail({
      name: 'iPhone 15',
      price: 799,
      originalPrice: null,
      badge: null,
      specs: [
        { icon: '⚡', label: 'Chip', value: 'A16 Bionic' },
        { icon: '📷', label: 'Camera', value: '48MP Main' },
        { icon: '🔋', label: 'Battery', value: '26 Hours' },
        { icon: '📶', label: 'Network', value: '5G' },
      ],
    }),
  },
]

export const brandFilters = ['Apple', 'Samsung', 'Google', 'OnePlus']

export const featureFilters = ['5G Support', 'Foldable', 'OLED Display']

// Helper: find product by id
export const getProductById = (id) =>
  allProducts.find((p) => p.id === Number(id)) || null