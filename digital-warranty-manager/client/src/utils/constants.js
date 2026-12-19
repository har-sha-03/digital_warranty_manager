import {
  Smartphone,
  Laptop,
  Tv,
  Home,
  Utensils,
  Armchair,
  Car,
  Wrench,
  Package,
} from 'lucide-react';

export const CATEGORIES = [
  'Electronics',
  'Mobiles & Tablets',
  'Computers & Laptops',
  'Home Appliances',
  'Kitchen Appliances',
  'Furniture',
  'Vehicles & Accessories',
  'Tools & Hardware',
  'Other',
];

export const CATEGORY_ICONS = {
  Electronics: Tv,
  'Mobiles & Tablets': Smartphone,
  'Computers & Laptops': Laptop,
  'Home Appliances': Home,
  'Kitchen Appliances': Utensils,
  Furniture: Armchair,
  'Vehicles & Accessories': Car,
  'Tools & Hardware': Wrench,
  Other: Package,
};

export const STATUS_LABELS = {
  active: 'Active',
  expiring: 'Expiring Soon',
  expired: 'Expired',
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Recently added' },
  { value: '-purchaseDate', label: 'Purchase date: newest' },
  { value: 'purchaseDate', label: 'Purchase date: oldest' },
  { value: 'warrantyExpiryDate', label: 'Expiry date: soonest' },
  { value: '-warrantyExpiryDate', label: 'Expiry date: latest' },
];
