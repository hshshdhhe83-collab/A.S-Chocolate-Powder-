import { Product, Coupon } from './types';

export const BRAND_INFO = {
  name: "A.S Chocolate Powder RCB",
  owner: "Aashish Sharma",
  phone: "+91 8360780792",
  email: "Hshshdhhe83@gmail.com",
  upiId: "vipan9355640092-2@okicici",
  tagline: "Sip the Royalty of Pure Velvet Cocoa",
  description: "Crafted with love and precision by Aashish Sharma, A.S Chocolate Powder RCB brings you the world's finest cocoa beans, slow-roasted and ground into a ultra-fine, soluble velvet powder. Elevate your daily milk, baking, and specialty drinks with a blend of rich cocoa, subtle vanilla undertones, and functional golden nutrients.",
  estDate: "Est. 2024"
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-classic",
    name: "A.S Chocolate Powder RCB – Premium Classic",
    description: "The ultimate signature blend for perfect daily hot or cold chocolate milk, loaded with deep chocolate flavor and key vitamins.",
    longDescription: "A.S Chocolate Powder RCB Premium Classic is our flag-ship chocolate powder, featuring premium beans sourced from West Africa, finely blended with organic cane sugar and a hint of Madagascar vanilla. It dissolves seamlessly in both ice-cold and steaming hot milk, creating an ultra-creamy, smooth texture with every sip. Free from artificial preservatives and fillers.",
    images: [
      "/src/assets/images/classic_chocolate_powder_pack_1784042469781.jpg",
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80"
    ],
    category: "Signature Blends",
    price: 299,
    weights: [
      { weight: "100g", price: 149, stock: 45 },
      { weight: "250g", price: 299, stock: 80 },
      { weight: "500g", price: 549, stock: 50 },
      { weight: "1kg", price: 999, stock: 25 }
    ],
    rating: 4.8,
    reviews: [
      {
        id: "rev-1",
        userName: "Rahul Verma",
        rating: 5,
        comment: "Absolutely outstanding quality! The powder is so fine and dissolves instantly without lumps. Highly recommended!",
        date: "2026-06-15"
      },
      {
        id: "rev-2",
        userName: "Anjali Gupta",
        rating: 4,
        comment: "Great taste and extremely rich chocolate aroma. My kids love it in cold milk.",
        date: "2026-07-02"
      }
    ],
    isBestSeller: true,
    featured: true,
    ingredients: ["Premium Dutch Processed Cocoa", "Organic Cane Sugar", "Madagascar Bourbon Vanilla Extract", "Calcium", "Vitamin D3", "Soy Lecithin"],
    usageDirections: [
      "Add 2 heaped tablespoons (approx 20g) of A.S Classic Powder to a mug.",
      "Pour 200ml of warm or hot milk.",
      "Stir vigorously until fully dissolved. For cold milkshake, blend with milk and ice cubes for 30 seconds."
    ]
  },
  {
    id: "prod-dark",
    name: "A.S Chocolate Powder RCB – Dark Indulgence",
    description: "Intense, bittersweet 85% dark cocoa blend with rich antioxidants for true dark chocolate lovers and bakers.",
    longDescription: "Unleash the bold depth of cocoa with our Dark Indulgence blend. Created for connoisseurs who appreciate the intricate bittersweet profile of pure, high-percentage dark chocolate. It features high-grade single-origin Dutch-processed cocoa powder, lightly sweetened with raw coconut sugar, delivering a highly robust cocoa punch. Excellent for dark milk, specialty mocha coffee, and gourmet baking.",
    images: [
      "/src/assets/images/dark_chocolate_powder_pack_1784042485779.jpg",
      "https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=600&q=80"
    ],
    category: "Dark Blends",
    price: 349,
    weights: [
      { weight: "100g", price: 189, stock: 30 },
      { weight: "250g", price: 349, stock: 65 },
      { weight: "500g", price: 649, stock: 40 },
      { weight: "1kg", price: 1199, stock: 15 }
    ],
    rating: 4.9,
    reviews: [
      {
        id: "rev-3",
        userName: "Vikram Malhotra",
        rating: 5,
        comment: "For anyone who appreciates actual high-quality dark chocolate, this is a masterpiece. Not too sweet, incredibly bold.",
        date: "2026-06-20"
      },
      {
        id: "rev-4",
        userName: "Sonia Sen",
        rating: 5,
        comment: "Made cookies with this powder, and they tasted like luxury bakeries! Also wonderful as a morning hot cocoa.",
        date: "2026-07-10"
      }
    ],
    isBestSeller: true,
    isNewArrival: true,
    featured: true,
    ingredients: ["85% Single-Origin Alkaline Cocoa Powder", "Organic Raw Coconut Sugar", "Natural Chocolate Extract", "Sea Salt Accent"],
    usageDirections: [
      "Mix 1.5 heaped tablespoons (approx 15g) of Dark Indulgence into a small cup with a splash of hot water.",
      "Whisk into a smooth paste to release the rich chocolate oils.",
      "Top up with 200ml of hot milk or oat milk, and whisk until frothy."
    ]
  },
  {
    id: "prod-hazelnut",
    name: "A.S Chocolate Powder RCB – Golden Hazelnut",
    description: "Decadent milk chocolate infused with toasted European hazelnut flavors for a dreamy, luxurious treat.",
    longDescription: "Indulge in a smooth, sweet symphony of velvety chocolate combined with the warm, buttery notes of premium roasted hazelnuts. The Golden Hazelnut blend tastes like liquid Ferrero Rocher in a mug! We use natural hazelnut extract and premium milk solids to deliver a comforting, rich experience that satisfies any dessert craving.",
    images: [
      "https://images.unsplash.com/photo-1587132137056-bfbf0166836e?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
    ],
    category: "Flavored Luxury",
    price: 379,
    weights: [
      { weight: "250g", price: 379, stock: 40 },
      { weight: "500g", price: 699, stock: 25 },
      { weight: "1kg", price: 1299, stock: 12 }
    ],
    rating: 4.7,
    reviews: [
      {
        id: "rev-5",
        userName: "Karan Johar",
        rating: 5,
        comment: "This has to be my absolute favorite. It is rich, nutty, and feels extremely luxurious. It is my go-to evening drink now.",
        date: "2026-07-05"
      }
    ],
    isNewArrival: true,
    ingredients: ["Premium Cocoa Powder", "Toasted Hazelnut Natural Extracts", "Whole Milk Solids", "Organic Cane Sugar", "Fine Sea Salt"],
    usageDirections: [
      "Add 2.5 tablespoons of Golden Hazelnut to hot milk.",
      "For a rich Nutella-like milkshake, blend with cold milk, a scoop of vanilla ice cream, and ice."
    ]
  },
  {
    id: "prod-saffron",
    name: "A.S Chocolate Powder RCB – Royal Saffron & Almond",
    description: "An exotic, premium heritage blend featuring handpicked Kashmiri saffron strands and finely ground rich almonds.",
    longDescription: "A glorious fusion of rich West African cocoa, premium Kashmiri saffron strands, and finely ground whole almonds. This heritage blend pays tribute to Royal Indian flavors, providing an enriching experience that is warm, nutty, and deeply fragrant. It provides essential brain nutrients from almonds and the relaxing mood benefits of pure saffron.",
    images: [
      "https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80"
    ],
    category: "Heritage Collection",
    price: 449,
    weights: [
      { weight: "250g", price: 449, stock: 20 },
      { weight: "500g", price: 849, stock: 15 }
    ],
    rating: 5.0,
    reviews: [
      {
        id: "rev-6",
        userName: "Priya Sharma",
        rating: 5,
        comment: "Oh my goodness, the aroma is mind-blowing! You can actually taste the almond crunch and see tiny saffron threads. Extremely rich and healing.",
        date: "2026-07-12"
      }
    ],
    isNewArrival: true,
    ingredients: ["Dutch Processed Premium Cocoa", "Handpicked Kashmiri Saffron Threads", "Finely Ground Blanched California Almonds", "Cardamom Extract", "Raw Honey Crystals"],
    usageDirections: [
      "Stir 2 tablespoons of Royal Saffron & Almond powder into piping hot milk.",
      "Simmer for 1 minute on low heat to let the saffron fully bloom and release its golden aroma.",
      "Serve warm, optionally garnished with silver leaf or chopped pistachios."
    ]
  },
  {
    id: "prod-sugarfree",
    name: "A.S Chocolate Powder RCB – Keto Sugar-Free Blend",
    description: "Zero added sugar, zero net carb diet-friendly cocoa blend sweetened with premium stevia & monk fruit extract.",
    longDescription: "Fitness and health-focused chocolate powder that does not compromise on flavor! Created for Keto, Diabetic, and health-conscious lifestyles, A.S Sugar-Free Blend contains premium dark cocoa, loaded with dietary fiber, sweetened with natural monk fruit and organic erythritol. Perfect for low-carb milk, protein shakes, or guilt-free chocolate mug cakes.",
    images: [
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=600&q=80"
    ],
    category: "Health & Keto",
    price: 329,
    weights: [
      { weight: "100g", price: 169, stock: 35 },
      { weight: "250g", price: 329, stock: 50 },
      { weight: "500g", price: 599, stock: 30 }
    ],
    rating: 4.6,
    reviews: [
      {
        id: "rev-7",
        userName: "Amit Patel",
        rating: 4,
        comment: "Excellent substitute for sugary chocolate powders. Dissolves well in almond milk. No bitter stevia aftertaste!",
        date: "2026-07-08"
      }
    ],
    ingredients: ["82% Pure Dark Cocoa Powder", "Organic Erythritol", "Pure Stevia Leaf Extract", "Monk Fruit Extract", "MCT Oil Powder", "Dietary Fiber (Inulin)"],
    usageDirections: [
      "Stir 2 level tablespoons of Keto Sugar-Free Blend into warm unsweetened almond milk, coconut milk, or skimmed milk.",
      "Add to your post-workout whey protein shake for an incredible chocolate-fudge flavor."
    ]
  }
];

export const COUPONS: Coupon[] = [
  { code: "ASGOLD10", discountType: "percentage", value: 10 },
  { code: "CHOCO20", discountType: "percentage", value: 20, minOrderValue: 500 },
  { code: "OFF100", discountType: "fixed", value: 100, minOrderValue: 800 },
  { code: "FREESHIP", discountType: "percentage", value: 0 } // handled custom
];

export const HERO_BANNER_PATH = "/src/assets/images/chocolate_hero_banner_1784042456482.jpg";
