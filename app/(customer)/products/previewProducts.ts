const productDetails = {
  upright: {
    name: "Upright LPG Cylinder",
    description: "An upright cylinder for everyday LPG needs.",
  },
  compact: {
    name: "Compact LPG Cylinder",
    description: "A compact cylinder for kitchens with limited space.",
  },
  horizontal: {
    name: "Horizontal LPG Cylinder",
    description: "A horizontal cylinder for setups that require side placement.",
  },
  tank: {
    name: "LPG Storage Tank",
    description: "A storage tank for facilities with dedicated LPG space.",
  },
  tankWithLadder: {
    name: "LPG Storage Tank with Ladder",
    description: "An LPG storage tank with a built-in access ladder.",
  },
};

const previewItems = [
  { src: "/Product-1.png", label: "2.0 kg", ...productDetails.upright },
  { src: "/Product-2.png", label: "2.7 kg", ...productDetails.compact },
  { src: "/Product-3.png", label: "5.0 kg", ...productDetails.upright },
  { src: "/Product-4.png", label: "2.0 kg", ...productDetails.upright },
  { src: "/Product-5.png", label: "2.0 kg", ...productDetails.upright },
  { src: "/Product-6.png", label: "2.0 kg", ...productDetails.upright },
  { src: "/Product-7.png", label: "2.0 kg", ...productDetails.horizontal },
  { src: "/Product-8.png", label: "2.0 kg", ...productDetails.upright },
  { src: "/Product-9.png", label: "2.0 kg", ...productDetails.upright },
  { src: "/Product-10.png", label: "2.0 kg", ...productDetails.tank },
  { src: "/Product-11.png", label: "2.0 kg", ...productDetails.tankWithLadder },
];

export const previewProducts = previewItems.map((product) => ({
  ...product,
  id: null,
  price: null,
}));
