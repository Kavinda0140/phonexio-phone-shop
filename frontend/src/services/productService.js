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