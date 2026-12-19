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

export const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  purchaseDate: { purchaseDate: 1 },
  '-purchaseDate': { purchaseDate: -1 },
  warrantyExpiryDate: { warrantyExpiryDate: 1 },
  '-warrantyExpiryDate': { warrantyExpiryDate: -1 },
};
