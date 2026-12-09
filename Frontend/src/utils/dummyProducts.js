// Sample product data matching the API response shape: { products: [...] }
export const SAMPLE_PRODUCTS_RESPONSE = {
  products: [
    {
      price: {
        amount: 1000,
        currency: "INR",
      },
      _id: "6b125cc9de69d033ac287584",
      title: "test_title",
      description: "test_description",
      seller: "6b125cc2de69d033ac287583",
      images: [
        {
          url: "https://ik.imagekit.io/s2oh9yea4/snitch/doomsday-button-update1-1785072206433_DRxuSRvYs.jpg",
          alt: "doomsday-button-update1-1785072206433.jpg",
          _id: "6b125cc9de69d033ac287585",
        },
      ],
      createdAt: "2026-12-04T06:25:13.083Z",
      updatedAt: "2026-12-04T06:25:13.083Z",
      __v: 0,
    },
    {
      price: {
        amount: 5000,
        currency: "INR",
      },
      _id: "6b1270ba09632450893f46a8",
      title: "Dooms Jersey",
      description: "ek no hai lelo",
      seller: "6b125cc2de69d033ac287583",
      images: [
        {
          url: "https://ik.imagekit.io/s2oh9yea4/snitch/doomsday-button-update1-1785072206433_jhEECLO-m.jpg",
          alt: "doomsday-button-update1-1785072206433.jpg",
          _id: "6b1270ba09632450893f46a9",
        },
      ],
      createdAt: "2026-12-04T07:50:18.704Z",
      updatedAt: "2026-12-04T07:50:18.704Z",
      __v: 0,
    },
  ],
};

export const DUMMY_PRODUCTS = SAMPLE_PRODUCTS_RESPONSE.products;

export const DUMMY_PRODUCT = DUMMY_PRODUCTS[0];
