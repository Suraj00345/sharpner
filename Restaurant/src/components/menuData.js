// Curated menu items with rich descriptions, dietary tags, and Unsplash imagery
export const MENU_ITEMS = [
  {
    id: 1,
    name: "Truffle & Wild Mushroom Arancini",
    category: "Starters",
    price: 340,
    rating: 4.8,
    prepTime: "15 mins",
    isVeg: true,
    isPopular: true,
    description:
      "Crispy saffron risotto balls stuffed with roasted forest mushrooms, aged parmesan, and black truffle aioli.",
    image:
      "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    name: "Charred Tandoori Prawns",
    category: "Starters",
    price: 490,
    rating: 4.9,
    prepTime: "20 mins",
    isVeg: false,
    isPopular: true,
    description:
      "Jumbo tiger prawns marinated in Kashmiri chili, smoked yogurt, and carom seeds, finished over live embers.",
    image:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    name: "Burrata & Heirloom Tomato Chaat",
    category: "Starters",
    price: 380,
    rating: 4.7,
    prepTime: "10 mins",
    isVeg: true,
    isPopular: false,
    description:
      "Creamy Pugliese burrata paired with spiced tamarind glaze, crispy lotus root chips, and fresh mint chutney.",
    image:
      "https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    name: "Smoked Butter Chicken Risotto",
    category: "Mains",
    price: 580,
    rating: 4.9,
    prepTime: "25 mins",
    isVeg: false,
    isPopular: true,
    description:
      "Velvety makhani-infused Arborio rice topped with chargrilled chicken tikka, fenugreek oil, and crisp garlic.",
    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 5,
    name: "24-Hour Dal Makhani & Garlic Naan",
    category: "Mains",
    price: 440,
    rating: 4.8,
    prepTime: "20 mins",
    isVeg: true,
    isPopular: true,
    description:
      "Slow-simmered black lentils enriched with white butter and cream, served with blistered roasted garlic naan.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 6,
    name: "Pan-Seared Sea Bass & Saffron Moilee",
    category: "Mains",
    price: 720,
    rating: 4.9,
    prepTime: "25 mins",
    isVeg: false,
    isPopular: false,
    description:
      "Crispy-skin coastal sea bass resting in a fragrant Kerala coconut-saffron broth with curry leaf oil.",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 7,
    name: "Paneer Tikka & Pistachio Wellington",
    category: "Mains",
    price: 520,
    rating: 4.6,
    prepTime: "30 mins",
    isVeg: true,
    isPopular: false,
    description:
      "Puff pastry encasing spiced cottage cheese, spinach duxelles, and crushed Iranian pistachios with korma jus.",
    image:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 8,
    name: "Saffron & Cardamom Tres Leches",
    category: "Desserts",
    price: 310,
    rating: 4.9,
    prepTime: "10 mins",
    isVeg: true,
    isPopular: true,
    description:
      "Sponge cake soaked in three saffron-infused milks, topped with Chantilly cream, rose petals, and pistachio.",
    image:
      "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 9,
    name: "Dark Chocolate & Chili Fondant",
    category: "Desserts",
    price: 350,
    rating: 4.8,
    prepTime: "15 mins",
    isVeg: true,
    isPopular: false,
    description:
      "Molten 70% single-origin dark chocolate cake with a hint of Bird’s Eye chili and vanilla bean gelato.",
    image:
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 10,
    name: "Smoked Mango & Jalapeño Fizz",
    category: "Drinks",
    price: 220,
    rating: 4.7,
    prepTime: "5 mins",
    isVeg: true,
    isPopular: true,
    description:
      "Alphonso mango nectar shaken with charred jalapeño, fresh lime, roasted cumin salt rim, and sparkling water.",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 11,
    name: "Rosewater & Hibiscus Iced Elixir",
    category: "Drinks",
    price: 210,
    rating: 4.6,
    prepTime: "5 mins",
    isVeg: true,
    isPopular: false,
    description:
      "Cold-brewed hibiscus tea infused with organic Kannauj rosewater, honey, and fresh pomegranate pearls.",
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 12,
    name: "Artisanal Cardamom Cold Brew",
    category: "Drinks",
    price: 240,
    rating: 4.8,
    prepTime: "5 mins",
    isVeg: true,
    isPopular: false,
    description:
      "18-hour steeped Chikmagalur Arabica coffee over hand-crushed green cardamom pods with sweet cream.",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
  },
];

export const CATEGORIES = ["All", "Starters", "Mains", "Desserts", "Drinks"];