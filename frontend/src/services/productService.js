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
  },
]

export const brandFilters = ['Apple', 'Samsung', 'Google', 'OnePlus']

export const featureFilters = ['5G Support', 'Foldable', 'OLED Display']