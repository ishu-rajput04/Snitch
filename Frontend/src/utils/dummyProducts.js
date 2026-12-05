// Dummy product data for frontend preview / fallback when no real products exist.
// Shape matches the API product shape consumed by ProductCard / Dashboard:
// _id, title, description, price: { amount, currency }, images: [{ url, alt }]
export const DUMMY_PRODUCTS = [
  {
    _id: "pdt_dummy_1",
    title: "Atelier Silk-Linen Trench Coat",
    description:
      "A timeless piece crafted for the modern wardrobe. Oversized silhouette, self-fabric belt, and tonal horn buttons.",
    price: { amount: 18999, currency: "INR" },
    images: [
      {
        url:
          "https://i.pinimg.com/736x/7e/d5/d7/7ed5d721a2ee37d9438c7879afcd116d.jpg",
        alt: "atelier-silk-linen-trench-coat.jpg",
      },
    ],
  },
  {
    _id: "pdt_dummy_2",
    title: "Dooms Jersey",
    description: "ek no hai lelo",
    price: { amount: 5000, currency: "INR" },
    images: [
      {
        url:
          "https://i.pinimg.com/736x/7e/d5/d7/7ed5d721a2ee37d9438c7879afcd116d.jpg",
        alt: "dooms-jersey.jpg",
      },
    ],
  },
];

export const DUMMY_PRODUCT = DUMMY_PRODUCTS[0];
