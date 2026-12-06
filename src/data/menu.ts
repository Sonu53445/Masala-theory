export type MenuCategory = "starters" | "mains" | "desserts";
export type DishPortion = "full" | "half";

export interface DishIngredient {
  id: string;
  name: string;
  quantity: string;
  image: string;
}

export interface DishExtra {
  id: string;
  name: string;
  priceInr: number;
  image: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceInr: number;
  supportsHalf: boolean;
  halfPriceInr?: number;
  category: MenuCategory;
  isVeg: boolean;
  image: string;
  alt: string;
  badge?: string;
  ingredients: DishIngredient[];
  extras: DishExtra[];
}

export function getDishPrice(
  dish: MenuItem,
  portion: DishPortion = "full"
): number {
  if (portion === "half" && dish.supportsHalf) {
    return dish.halfPriceInr ?? Math.round(dish.priceInr / 2);
  }
  return dish.priceInr;
}

export interface SignatureCard {
  id: string;
  title: string;
  subtitle: string;
  priceInr: number;
  isVeg: boolean;
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}

/**
 * Editable order & checkout settings.
 * Set `whatsappNumber` to your restaurant number (digits only with country code).
 */
export const ORDER_SETTINGS = {
  whatsappNumber: "91XXXXXXXXXX",
  taxPercent: 0, // Default 0; e.g. set to 5 for 5% GST
  deliveryFeeInr: 0, // Default 0; e.g. set to 40 for ₹40 delivery
};

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: "starters", label: "Starters" },
  { id: "mains", label: "Mains" },
  { id: "desserts", label: "Desserts" },
];

export const MENU_ITEMS: MenuItem[] = [
  // Starters
  {
    id: "paneer-tikka",
    name: "Paneer Tikka",
    description: "Charred cottage cheese, mint chutney",
    priceInr: 289,
    supportsHalf: true,
    halfPriceInr: 145,
    category: "starters",
    isVeg: true,
    image: "/images/paneer-tikka.png",
    alt: "Top-view Paneer Tikka skewers with bell peppers and charred cottage cheese",
    ingredients: [
      { id: "pt-1", name: "Malai Paneer", quantity: "180 g", image: "/ingredients/paneer.png" },
      { id: "pt-2", name: "Charred Peppers & Onion", quantity: "80 g", image: "/ingredients/capsicum.png" },
      { id: "pt-3", name: "Fresh Mint Chutney", quantity: "45 ml", image: "/ingredients/mint.png" },
      { id: "pt-4", name: "Kashmiri Tandoori Masala", quantity: "1 tbsp", image: "/ingredients/spices.png" },
    ],
    extras: [
      { id: "ex-mint", name: "Mint Chutney", priceInr: 35, image: "/extras/mint-chutney.png" },
      { id: "ex-onion", name: "Laccha Onion", priceInr: 40, image: "/extras/laccha-onion.png" },
      { id: "ex-naan", name: "Butter Naan", priceInr: 65, image: "/extras/butter-naan.png" },
    ],
  },
  {
    id: "chicken-65",
    name: "Chicken 65",
    description: "Crispy, spicy, curry leaf tempering",
    priceInr: 329,
    supportsHalf: true,
    halfPriceInr: 165,
    category: "starters",
    isVeg: false,
    image: "/images/chicken-65.png",
    alt: "Top-view crispy Chicken 65 tempered with curry leaves",
    ingredients: [
      { id: "c65-1", name: "Boneless Chicken Thigh", quantity: "200 g", image: "/ingredients/chicken.png" },
      { id: "c65-2", name: "Crispy Curry Leaves", quantity: "15 leaves", image: "/ingredients/curry-leaves.png" },
      { id: "c65-3", name: "Guntur Red Chilli", quantity: "2 tsp", image: "/ingredients/chilli.png" },
      { id: "c65-4", name: "Toasted Whole Spices", quantity: "1 tbsp", image: "/ingredients/spices.png" },
    ],
    extras: [
      { id: "ex-mint", name: "Mint Chutney", priceInr: 35, image: "/extras/mint-chutney.png" },
      { id: "ex-onion", name: "Laccha Onion", priceInr: 40, image: "/extras/laccha-onion.png" },
      { id: "ex-raita", name: "Cooling Raita", priceInr: 55, image: "/extras/raita.png" },
    ],
  },
  {
    id: "hara-bhara",
    name: "Hara Bhara Kebab",
    description: "Spinach and green pea patties",
    priceInr: 249,
    supportsHalf: true,
    halfPriceInr: 125,
    category: "starters",
    isVeg: true,
    image: "/images/hara-bhara.png",
    alt: "Top-view Hara Bhara Kebab patties made with spinach and green peas",
    ingredients: [
      { id: "hb-1", name: "Baby Spinach", quantity: "120 g", image: "/ingredients/spinach.png" },
      { id: "hb-2", name: "Sweet Green Peas", quantity: "100 g", image: "/ingredients/peas.png" },
      { id: "hb-3", name: "Cottage Cheese Crumble", quantity: "60 g", image: "/ingredients/paneer.png" },
      { id: "hb-4", name: "Mint Dip", quantity: "45 ml", image: "/ingredients/mint.png" },
    ],
    extras: [
      { id: "ex-mint", name: "Mint Chutney", priceInr: 35, image: "/extras/mint-chutney.png" },
      { id: "ex-onion", name: "Laccha Onion", priceInr: 40, image: "/extras/laccha-onion.png" },
      { id: "ex-raita", name: "Cooling Raita", priceInr: 55, image: "/extras/raita.png" },
    ],
  },

  // Mains
  {
    id: "butter-chicken",
    name: "Butter Chicken",
    description: "Tandoori chicken, creamy tomato gravy",
    priceInr: 429,
    supportsHalf: true,
    halfPriceInr: 215,
    category: "mains",
    isVeg: false,
    image: "/images/butter-chicken.png",
    alt: "Top-view Butter Chicken simmered in creamy tomato gravy",
    badge: "House Classic",
    ingredients: [
      { id: "bc-1", name: "Charred Tandoori Chicken", quantity: "220 g", image: "/ingredients/chicken.png" },
      { id: "bc-2", name: "Vine Tomato Makhani", quantity: "180 ml", image: "/ingredients/tomato.png" },
      { id: "bc-3", name: "Cultured White Butter & Cream", quantity: "50 ml", image: "/ingredients/cream.png" },
      { id: "bc-4", name: "Kasuri Methi & Spices", quantity: "1 tbsp", image: "/ingredients/spices.png" },
    ],
    extras: [
      { id: "ex-naan", name: "Butter Naan", priceInr: 65, image: "/extras/butter-naan.png" },
      { id: "ex-gravy", name: "Extra Gravy", priceInr: 85, image: "/extras/extra-gravy.png" },
      { id: "ex-raita", name: "Boondi Raita", priceInr: 65, image: "/extras/raita.png" },
      { id: "ex-onion", name: "Laccha Onion", priceInr: 40, image: "/extras/laccha-onion.png" },
    ],
  },
  {
    id: "dal-makhani",
    name: "Dal Makhani",
    description: "Black lentils, slow cooked overnight",
    priceInr: 319,
    supportsHalf: true,
    halfPriceInr: 160,
    category: "mains",
    isVeg: true,
    image: "/images/dal-makhani.png",
    alt: "Top-view slow-cooked black lentil Dal Makhani",
    ingredients: [
      { id: "dm-1", name: "Whole Black Urad Lentils", quantity: "200 g", image: "/ingredients/lentils.png" },
      { id: "dm-2", name: "Slow-Roasted Tomato Puree", quantity: "120 ml", image: "/ingredients/tomato.png" },
      { id: "dm-3", name: "Churned Butter & Cream", quantity: "45 ml", image: "/ingredients/cream.png" },
      { id: "dm-4", name: "Smoked Garam Masala", quantity: "1 tsp", image: "/ingredients/spices.png" },
    ],
    extras: [
      { id: "ex-naan", name: "Butter Naan", priceInr: 65, image: "/extras/butter-naan.png" },
      { id: "ex-gravy", name: "Extra Tadka Cream", priceInr: 55, image: "/extras/extra-gravy.png" },
      { id: "ex-onion", name: "Laccha Onion", priceInr: 40, image: "/extras/laccha-onion.png" },
    ],
  },
  {
    id: "biryani",
    name: "Dum Biryani",
    description: "Basmati rice, saffron, whole spices",
    priceInr: 379,
    supportsHalf: true,
    halfPriceInr: 190,
    category: "mains",
    isVeg: false,
    image: "/images/biryani.png",
    alt: "Top-view fragrant saffron Dum Biryani with whole spices",
    ingredients: [
      { id: "br-1", name: "Aged Basmati Rice", quantity: "250 g", image: "/ingredients/basmati.png" },
      { id: "br-2", name: "Kashmiri Saffron Strands", quantity: "1 pinch", image: "/ingredients/saffron.png" },
      { id: "br-3", name: "Star Anise & Green Cardamom", quantity: "6 pods", image: "/ingredients/cardamom.png" },
      { id: "br-4", name: "Crispy Mint & Coriander", quantity: "20 g", image: "/ingredients/mint.png" },
    ],
    extras: [
      { id: "ex-raita", name: "Burani Raita", priceInr: 65, image: "/extras/raita.png" },
      { id: "ex-gravy", name: "Mirchi Salan Gravy", priceInr: 75, image: "/extras/extra-gravy.png" },
      { id: "ex-mint", name: "Mint Chutney", priceInr: 35, image: "/extras/mint-chutney.png" },
    ],
  },

  // Desserts
  {
    id: "gulab-jamun",
    name: "Gulab Jamun",
    description: "Warm, soaked in cardamom syrup",
    priceInr: 149,
    supportsHalf: false,
    category: "desserts",
    isVeg: true,
    image: "/images/gulab-jamun.png",
    alt: "Top-view warm Gulab Jamun in cardamom syrup",
    ingredients: [
      { id: "gj-1", name: "Reduced Khoya Milk Solids", quantity: "3 pcs", image: "/ingredients/milk.png" },
      { id: "gj-2", name: "Green Cardamom Syrup", quantity: "60 ml", image: "/ingredients/cardamom.png" },
      { id: "gj-3", name: "Saffron Threads", quantity: "1 pinch", image: "/ingredients/saffron.png" },
      { id: "gj-4", name: "Slivered Pistachio", quantity: "1 tbsp", image: "/ingredients/pistachio.png" },
    ],
    extras: [
      { id: "ex-ice", name: "Vanilla Ice Cream Scoop", priceInr: 65, image: "/extras/ice-cream.png" },
      { id: "ex-rabri", name: "Warm Saffron Rabri", priceInr: 75, image: "/extras/rabri.png" },
    ],
  },
  {
    id: "rasmalai",
    name: "Rasmalai",
    description: "Saffron milk and pistachio",
    priceInr: 179,
    supportsHalf: false,
    category: "desserts",
    isVeg: true,
    image: "/images/rasmalai.png",
    alt: "Top-view chilled Rasmalai topped with saffron and pistachio",
    ingredients: [
      { id: "rm-1", name: "Soft Chhena Discs", quantity: "2 pcs", image: "/ingredients/milk.png" },
      { id: "rm-2", name: "Chilled Saffron Rabri", quantity: "110 ml", image: "/ingredients/saffron.png" },
      { id: "rm-3", name: "Roasted Pistachio", quantity: "15 g", image: "/ingredients/pistachio.png" },
      { id: "rm-4", name: "Crushed Cardamom", quantity: "1/2 tsp", image: "/ingredients/cardamom.png" },
    ],
    extras: [
      { id: "ex-rabri", name: "Extra Saffron Rabri", priceInr: 75, image: "/extras/rabri.png" },
      { id: "ex-ice", name: "Malai Ice Cream Scoop", priceInr: 65, image: "/extras/ice-cream.png" },
    ],
  },
  {
    id: "kulfi",
    name: "Malai Kulfi",
    description: "Traditional slow-reduced ice cream",
    priceInr: 129,
    supportsHalf: false,
    category: "desserts",
    isVeg: true,
    image: "/images/kulfi.png",
    alt: "Top-view traditional slow-reduced Malai Kulfi",
    ingredients: [
      { id: "mk-1", name: "Slow-Reduced Whole Milk", quantity: "130 g", image: "/ingredients/milk.png" },
      { id: "mk-2", name: "Green Cardamom", quantity: "1/2 tsp", image: "/ingredients/cardamom.png" },
      { id: "mk-3", name: "Roasted Pistachio", quantity: "15 g", image: "/ingredients/pistachio.png" },
      { id: "mk-4", name: "Saffron Essence", quantity: "1 pinch", image: "/ingredients/saffron.png" },
    ],
    extras: [
      { id: "ex-rabri", name: "Chilled Rabri Drizzle", priceInr: 75, image: "/extras/rabri.png" },
      { id: "ex-ice", name: "Extra Kulfi Serve", priceInr: 99, image: "/extras/ice-cream.png" },
    ],
  },
];

export const SIGNATURE_SHOWCASE = {
  eyebrow: "Signature Table",
  heading: "Crafted around the tandoor & slow-simmered handi",
  centerDish: {
    name: "The Masala Theory Spread",
    description:
      "Tandoor-charred paneer tikka, velvet butter chicken, saffron dum biryani, and warm saffron mithai",
    image: "/images/signature-feast.webp",
    alt: "Overhead spread of Masala Theory signature dishes and whole spices",
  },
  floatingCards: [
    {
      id: "sig-paneer",
      title: "Paneer Tikka",
      subtitle: "Smoky tandoor char & fresh mint chutney",
      priceInr: 289,
      isVeg: true,
      position: "top-left",
    },
    {
      id: "sig-dal",
      title: "Dal Makhani",
      subtitle: "Overnight simmered black lentils & white butter",
      priceInr: 319,
      isVeg: true,
      position: "top-right",
    },
    {
      id: "sig-biryani",
      title: "Dum Biryani",
      subtitle: "Aged basmati, saffron & toasted whole spices",
      priceInr: 379,
      isVeg: false,
      position: "bottom-left",
    },
    {
      id: "sig-rasmalai",
      title: "Rasmalai",
      subtitle: "Chilled saffron milk & crushed pistachio",
      priceInr: 179,
      isVeg: true,
      position: "bottom-right",
    },
  ] satisfies SignatureCard[],
};
