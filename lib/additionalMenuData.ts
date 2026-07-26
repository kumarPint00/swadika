import type { Dish } from "./menuData";

type AdditionalDishInput = {
  id: string;
  name: string;
  category: string;
  price: number;
  isVeg: boolean;
  spiceLevel: Dish["spiceLevel"];
  prepTime: string;
  servings?: number;
  image?: string;
  isNew?: boolean;
  isBestseller?: boolean;
};

const categoryImages: Record<string, string> = {
  "Combo Meals": "/menu/combo-meals.jpg",
  Snacks: "/menu/snacks.jpg",
  "Main Course": "/menu/main-course.jpg",
  "Rice & Biryani": "/menu/main-course.jpg",
  Breads: "/menu/breads.jpg",
  "Regional Delights": "/menu/regional-delights.jpg",
  Sides: "/menu/sides.jpg",
  Desserts: "/menu/desserts.jpg",
  Beverages: "/menu/beverages.jpg",
  "Gym Meals": "/menu/main-course.jpg",
  "Air Fryer Specials": "/menu/snacks.jpg",
  "Quick Meals": "/menu/combo-meals.jpg",
  "Add-ons": "/menu/add-ons.jpg",
};

const categoryOrigins: Record<string, string> = {
  "Combo Meals": "Bihar, Uttar Pradesh and North India",
  Snacks: "Bihar, Uttar Pradesh and Indian street kitchens",
  "Main Course": "North Indian home kitchens",
  "Rice & Biryani": "Indian rice kitchens",
  Breads: "North Indian tawa and tandoor kitchens",
  "Regional Delights": "Bihar and Uttar Pradesh",
  Sides: "Indian meal accompaniments",
  Desserts: "Indian mithai traditions",
  Beverages: "Indian seasonal drinks",
  "Gym Meals": "Swadika fitness kitchen",
  "Air Fryer Specials": "Swadika low-oil kitchen",
  "Quick Meals": "Swadika express kitchen",
  "Add-ons": "Swadika kitchen extras",
};

const categoryPairings: Record<string, string[]> = {
  "Combo Meals": ["Pickle", "Papad", "Masala Chaas"],
  Snacks: ["Green Chutney", "Tamarind Chutney", "Masala Chai"],
  "Main Course": ["Roti", "Jeera Rice", "Raita"],
  "Rice & Biryani": ["Raita", "Pickle", "Papad"],
  Breads: ["Dal Tadka", "Paneer Curry", "Chicken Curry"],
  "Regional Delights": ["Masala Chai", "Sattu Drink", "Curd"],
  Sides: ["Thali", "Rice Bowls", "Paratha Combos"],
  Desserts: ["Masala Chai", "Thandai", "Badam Milk"],
  Beverages: ["Snacks", "Paratha Combos", "Sweet Boxes"],
  "Gym Meals": ["Green Salad", "Masala Chaas", "Extra Boiled Egg"],
  "Air Fryer Specials": ["Green Chutney", "Mint Raita", "Jal Jeera"],
  "Quick Meals": ["Masala Chaas", "Papad", "Green Chutney"],
  "Add-ons": ["Any meal", "Thalis", "Rice Bowls"],
};

function caloriesFor(category: string, price: number): number {
  const base: Record<string, number> = {
    "Combo Meals": 520,
    Snacks: 260,
    "Main Course": 380,
    "Rice & Biryani": 560,
    Breads: 180,
    "Regional Delights": 310,
    Sides: 110,
    Desserts: 340,
    Beverages: 140,
    "Gym Meals": 420,
    "Air Fryer Specials": 240,
    "Quick Meals": 360,
    "Add-ons": 90,
  };
  return (base[category] ?? 300) + Math.round(price / 10) * 5;
}

function dishBase(name: string): string {
  return name
    .replace(/^(10|15|30) Min\s+/i, "")
    .replace(/^Air Fryer\s+/i, "")
    .replace(/\s+(Combo|Bowl|Box|Meal|Thali|Cup|Mini|Only)$/i, "")
    .trim();
}

function proteinFor(input: AdditionalDishInput): string {
  const name = input.name.toLowerCase();
  if (name.includes("chicken")) return "Chicken";
  if (name.includes("mutton")) return "Mutton";
  if (name.includes("fish")) return "Fish";
  if (name.includes("egg")) return "Egg";
  if (name.includes("paneer")) return "Paneer";
  if (name.includes("tofu")) return "Tofu";
  if (name.includes("chana") || name.includes("chole")) return "Chana";
  if (name.includes("rajma")) return "Rajma";
  if (name.includes("dal")) return "Dal";
  if (name.includes("sprout")) return "Sprouts";
  if (name.includes("sattu")) return "Sattu";
  return input.isVeg ? "Seasonal vegetable" : "Lean protein";
}

function cookingMethodFor(input: AdditionalDishInput): string {
  const name = input.name.toLowerCase();
  if (input.category === "Air Fryer Specials" || name.includes("air fryer")) return "air-fried";
  if (input.category === "Gym Meals") return "lightly sauteed or grilled";
  if (input.category === "Breads" || name.includes("paratha") || name.includes("roti")) return "tawa-cooked";
  if (input.category === "Beverages" || name.includes("shake") || name.includes("sharbat") || name.includes("lassi") || name.includes("chai")) return "mixed or brewed";
  if (input.category === "Desserts" || name.includes("kheer") || name.includes("halwa")) return "slow-cooked";
  if (input.category === "Rice & Biryani" || name.includes("rice") || name.includes("biryani") || name.includes("pulao")) return "rice-cooked";
  if (input.category === "Quick Meals") return "express-cooked";
  return "home-style cooked";
}

function ingredientsFor(input: AdditionalDishInput): string[] {
  const base = dishBase(input.name);
  const protein = proteinFor(input);
  const name = input.name.toLowerCase();

  if (input.category === "Beverages" || name.includes("shake") || name.includes("sharbat") || name.includes("lassi") || name.includes("chai")) {
    return [
      `${base} base`,
      name.includes("chai") ? "Tea leaves" : "Fresh curd, milk, sattu or fruit base",
      "Roasted cumin or cardamom",
      "Sugar, jaggery, salt or honey as required",
      "Ice or hot water/milk as per serving style",
    ];
  }

  if (input.category === "Desserts" || name.includes("kheer") || name.includes("halwa") || name.includes("ladoo")) {
    return [
      `${base} main base`,
      "Milk, ghee or chhena as required",
      "Sugar or jaggery",
      "Cardamom powder",
      "Chopped nuts and saffron garnish",
    ];
  }

  if (input.category === "Breads" || name.includes("paratha") || name.includes("roti") || name.includes("poori") || name.includes("naan")) {
    return [
      "Fresh wheat or refined flour dough",
      `${base} stuffing or topping`,
      "Salt and ajwain",
      "Ghee or butter",
      "Curd, pickle or chutney for serving",
    ];
  }

  if (input.category === "Air Fryer Specials" || name.includes("air fryer")) {
    return [
      `${base} prepared base`,
      "Hung curd or light besan coating",
      "Ginger-garlic paste",
      "Swadika tikka or chaat masala",
      "One teaspoon oil for brushing",
      "Green chutney and onion salad",
    ];
  }

  if (input.category === "Gym Meals") {
    return [
      `${protein} protein base`,
      "Brown rice, millet, quinoa, oats or sprouts",
      "Seasonal vegetables",
      "Measured oil or ghee",
      "Lemon juice and fresh herbs",
      "Roasted cumin, pepper and house masala",
    ];
  }

  if (input.category === "Quick Meals") {
    return [
      `${base} prepped base`,
      `${protein} or seasonal vegetable portion`,
      "Ready house masala",
      "Fresh coriander and lemon",
      "Chutney, curd or pickle accompaniment",
    ];
  }

  if (input.category === "Rice & Biryani" || name.includes("rice") || name.includes("biryani") || name.includes("pulao")) {
    return [
      "Basmati or daily rice",
      `${protein} or vegetable base`,
      "Whole spices and bay leaf",
      "Ghee or measured oil",
      "Fried onion or fresh coriander",
      "Raita for serving",
    ];
  }

  if (input.category === "Sides" || input.category === "Add-ons") {
    return [
      `${base} portion`,
      "Fresh herbs",
      "House seasoning",
      "Lemon, curd or chutney base as needed",
    ];
  }

  return [
    `${base} main ingredient`,
    "Onion-tomato masala",
    "Ginger-garlic paste",
    "Turmeric, coriander and chilli powder",
    "Garam masala",
    "Fresh coriander garnish",
  ];
}

function instructionsFor(input: AdditionalDishInput): string[] {
  const base = dishBase(input.name);
  const protein = proteinFor(input);
  const name = input.name.toLowerCase();

  if (input.category === "Beverages" || name.includes("shake") || name.includes("sharbat") || name.includes("lassi") || name.includes("chai")) {
    return [
      `Prepare the ${base.toLowerCase()} base fresh for the order.`,
      "Blend, churn or brew with the required milk, curd, water or tea base.",
      "Balance sweetness, salt and spices according to the recipe.",
      "Strain or froth if needed, then pack hot or chilled in a sealed cup.",
    ];
  }

  if (input.category === "Air Fryer Specials" || name.includes("air fryer")) {
    return [
      `Shape or portion the ${base.toLowerCase()} base evenly.`,
      "Coat lightly with marinade or besan mix and brush with minimal oil.",
      "Preheat the air fryer and cook until the outside turns crisp.",
      "Turn once for even browning, then finish with chaat masala.",
      "Pack with chutney so it stays crisp during delivery.",
    ];
  }

  if (input.category === "Gym Meals") {
    return [
      `Cook the ${protein.toLowerCase()} base with measured oil and light spices.`,
      "Prepare the complex carb portion such as millet, brown rice, quinoa, oats or sprouts.",
      "Add sauteed vegetables for fibre and freshness.",
      "Finish with lemon, herbs and roasted cumin instead of heavy cream.",
      "Pack in a balanced meal box with protein and carbs portioned clearly.",
    ];
  }

  if (input.category === "Quick Meals") {
    return [
      `Use prepped ${base.toLowerCase()} components to keep the order within ${input.prepTime}.`,
      "Heat the tawa or pan and toss the main ingredient with house masala.",
      "Add rice, roti, curd or salad base depending on the dish format.",
      "Finish with coriander, lemon and a quick seasoning check.",
      "Pack immediately for fast delivery while hot or fresh.",
    ];
  }

  if (input.category === "Breads" || name.includes("paratha") || name.includes("roti") || name.includes("poori") || name.includes("naan")) {
    return [
      "Knead fresh dough and rest briefly for softness.",
      `Prepare the ${base.toLowerCase()} stuffing or topping.`,
      "Roll evenly and cook on tawa, tandoor or fryer as required.",
      "Apply ghee or butter lightly after cooking.",
      "Pack with curd, pickle or chutney while still warm.",
    ];
  }

  if (input.category === "Rice & Biryani" || name.includes("rice") || name.includes("biryani") || name.includes("pulao")) {
    return [
      "Cook rice until fluffy and keep grains separate.",
      `Prepare the ${protein.toLowerCase()} or vegetable masala base.`,
      "Layer or toss rice with spices, herbs and ghee.",
      "Steam briefly so the aroma settles into the rice.",
      "Serve with raita, pickle or papad.",
    ];
  }

  if (input.category === "Desserts" || name.includes("kheer") || name.includes("halwa") || name.includes("ladoo")) {
    return [
      `Prepare the ${base.toLowerCase()} base with ghee, milk or chhena as required.`,
      "Cook on low heat until the texture thickens and turns aromatic.",
      "Sweeten with sugar or jaggery and add cardamom.",
      "Finish with nuts or saffron.",
      "Pack warm or chilled depending on the dessert.",
    ];
  }

  return [
    `Prepare and portion the ${base.toLowerCase()} ingredients.`,
    "Cook onion-tomato masala with ginger-garlic and whole spices.",
    `Add ${protein.toLowerCase()} and simmer until fully cooked and well coated.`,
    "Adjust salt, spice and consistency for delivery.",
    "Garnish with coriander and pack with suggested accompaniments.",
  ];
}

function buildDish(input: AdditionalDishInput): Dish {
  const isDrink = input.category === "Beverages";
  const origin = categoryOrigins[input.category] ?? "Swadika kitchen";
  const pairings = categoryPairings[input.category] ?? ["Pickle", "Chutney"];
  const ingredients = ingredientsFor(input);
  const instructions = instructionsFor(input);
  const method = cookingMethodFor(input);

  return {
    id: input.id,
    name: input.name,
    category: input.category,
    price: input.price,
    image: input.image ?? categoryImages[input.category] ?? "/menu/main-course.jpg",
    description: `${input.name} is a ${method} Swadika recipe made with fresh ingredients, balanced spices, and a delivery-friendly home-kitchen finish.`,
    rating: input.isBestseller ? 4.8 : input.isNew ? 4.7 : 4.6,
    isVeg: input.isVeg,
    isNew: input.isNew ?? true,
    isBestseller: input.isBestseller,
    prepTime: input.prepTime,
    servings: input.servings ?? 1,
    spiceLevel: input.spiceLevel,
    story: `${input.name} extends Swadika's promise of ghar ka swaad with a clear recipe format, practical prep time, and the comfort of food that feels cooked for the family, not mass-produced.`,
    ingredients,
    instructions,
    nutrition: {
      calories: caloriesFor(input.category, input.price),
      protein: input.isVeg ? "8g" : "18g",
      carbs: isDrink ? "24g" : "42g",
      fat: input.category === "Desserts" ? "14g" : "10g",
    },
    origin,
    traditionalServing: isDrink ? "Served in a sealed cup or kulhad-style presentation" : "Served hot in delivery-safe Swadika packaging",
    pairing: pairings,
  };
}

const additionalDishInputs: AdditionalDishInput[] = [
  { id: "dal-chawal-aloo-fry-combo", name: "Dal Chawal Aloo Fry Combo", category: "Combo Meals", price: 140, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins", isBestseller: true },
  { id: "rajma-chawal-bowl", name: "Rajma Chawal Bowl", category: "Combo Meals", price: 150, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins", isBestseller: true },
  { id: "chole-chawal-bowl", name: "Chole Chawal Bowl", category: "Combo Meals", price: 145, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "kadhi-pakora-chawal-combo", name: "Kadhi Pakora Chawal Combo", category: "Combo Meals", price: 150, isVeg: true, spiceLevel: "Mild", prepTime: "35 mins" },
  { id: "aloo-paratha-breakfast-combo", name: "Aloo Paratha Breakfast Combo", category: "Combo Meals", price: 120, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins", isBestseller: true },
  { id: "paneer-paratha-combo", name: "Paneer Paratha Combo", category: "Combo Meals", price: 150, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "egg-curry-rice-combo", name: "Egg Curry Rice Combo", category: "Combo Meals", price: 160, isVeg: false, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "chicken-curry-rice-bowl", name: "Chicken Curry Rice Bowl", category: "Combo Meals", price: 190, isVeg: false, spiceLevel: "Hot", prepTime: "40 mins", isBestseller: true },
  { id: "mutton-curry-rice-bowl", name: "Mutton Curry Rice Bowl", category: "Combo Meals", price: 230, isVeg: false, spiceLevel: "Hot", prepTime: "50 mins" },
  { id: "mini-ghar-ka-khana-thali", name: "Mini Ghar Ka Khana Thali", category: "Combo Meals", price: 130, isVeg: true, spiceLevel: "Mild", prepTime: "30 mins", isBestseller: true },
  { id: "office-lunch-veg-thali", name: "Office Lunch Veg Thali", category: "Combo Meals", price: 170, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "office-lunch-non-veg-thali", name: "Office Lunch Non-Veg Thali", category: "Combo Meals", price: 220, isVeg: false, spiceLevel: "Hot", prepTime: "45 mins" },
  { id: "litti-chokha-family-box", name: "Litti Chokha Family Box", category: "Combo Meals", price: 360, isVeg: true, spiceLevel: "Medium", prepTime: "45 mins", servings: 4, isBestseller: true },
  { id: "paratha-combo-box", name: "Paratha Combo Box", category: "Combo Meals", price: 260, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins", servings: 2 },
  { id: "weekend-mutton-special-thali", name: "Weekend Mutton Special Thali", category: "Combo Meals", price: 280, isVeg: false, spiceLevel: "Hot", prepTime: "55 mins", isBestseller: true },
  { id: "ghugni-chaat", name: "Ghugni Chaat", category: "Snacks", price: 60, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins", isBestseller: true },
  { id: "chana-ghugni", name: "Chana Ghugni", category: "Snacks", price: 55, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins", isBestseller: true },
  { id: "nimki", name: "Nimki", category: "Snacks", price: 45, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "mathri", name: "Mathri", category: "Snacks", price: 45, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "sattu-kachori", name: "Sattu Kachori", category: "Snacks", price: 55, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "pyaz-kachori", name: "Pyaz Kachori", category: "Snacks", price: 55, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "dal-kachori", name: "Dal Kachori", category: "Snacks", price: 55, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "aloo-chop", name: "Aloo Chop", category: "Snacks", price: 50, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins" },
  { id: "beguni", name: "Beguni", category: "Snacks", price: 55, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins" },
  { id: "moong-dal-pakora", name: "Moong Dal Pakora", category: "Snacks", price: 65, isVeg: true, spiceLevel: "Medium", prepTime: "18 mins" },
  { id: "mirchi-pakora", name: "Mirchi Pakora", category: "Snacks", price: 60, isVeg: true, spiceLevel: "Hot", prepTime: "15 mins" },
  { id: "paneer-tikka-bites", name: "Paneer Tikka Bites", category: "Snacks", price: 120, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins" },
  { id: "chicken-pakora", name: "Chicken Pakora", category: "Snacks", price: 140, isVeg: false, spiceLevel: "Hot", prepTime: "25 mins" },
  { id: "keema-samosa", name: "Keema Samosa", category: "Snacks", price: 90, isVeg: false, spiceLevel: "Hot", prepTime: "20 mins" },
  { id: "dahi-puchka", name: "Dahi Puchka", category: "Snacks", price: 60, isVeg: true, spiceLevel: "Medium", prepTime: "10 mins" },
  { id: "sev-puri", name: "Sev Puri", category: "Snacks", price: 55, isVeg: true, spiceLevel: "Medium", prepTime: "10 mins" },
  { id: "corn-chaat", name: "Corn Chaat", category: "Snacks", price: 60, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "masala-peanuts", name: "Masala Peanuts", category: "Snacks", price: 45, isVeg: true, spiceLevel: "Medium", prepTime: "8 mins" },
  { id: "poha-chivda", name: "Poha Chivda", category: "Snacks", price: 45, isVeg: true, spiceLevel: "Mild", prepTime: "8 mins" },
  { id: "dal-tadka", name: "Dal Tadka", category: "Main Course", price: 100, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins" },
  { id: "dal-fry", name: "Dal Fry", category: "Main Course", price: 95, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "arhar-dal", name: "Arhar Dal", category: "Main Course", price: 90, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "moong-dal", name: "Moong Dal", category: "Main Course", price: 85, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "panchmel-dal", name: "Panchmel Dal", category: "Main Course", price: 110, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "aloo-gobhi", name: "Aloo Gobhi", category: "Main Course", price: 100, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "dum-aloo", name: "Dum Aloo", category: "Main Course", price: 110, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "jeera-aloo", name: "Jeera Aloo", category: "Main Course", price: 90, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "lauki-chana-dal", name: "Lauki Chana Dal", category: "Main Course", price: 105, isVeg: true, spiceLevel: "Mild", prepTime: "35 mins" },
  { id: "parwal-aloo-sabzi", name: "Parwal Aloo Sabzi", category: "Main Course", price: 110, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "sarson-ka-saag", name: "Sarson Ka Saag", category: "Main Course", price: 130, isVeg: true, spiceLevel: "Medium", prepTime: "40 mins" },
  { id: "paneer-butter-masala", name: "Paneer Butter Masala", category: "Main Course", price: 160, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins", isBestseller: true },
  { id: "shahi-paneer", name: "Shahi Paneer", category: "Main Course", price: 170, isVeg: true, spiceLevel: "Mild", prepTime: "35 mins" },
  { id: "kadai-paneer", name: "Kadai Paneer", category: "Main Course", price: 160, isVeg: true, spiceLevel: "Hot", prepTime: "35 mins" },
  { id: "palak-paneer", name: "Palak Paneer", category: "Main Course", price: 150, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "paneer-bhurji", name: "Paneer Bhurji", category: "Main Course", price: 150, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins" },
  { id: "chole-masala-main", name: "Chole Masala", category: "Main Course", price: 115, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "dum-aloo-banarasi", name: "Dum Aloo Banarasi", category: "Main Course", price: 120, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "egg-curry", name: "Egg Curry", category: "Main Course", price: 130, isVeg: false, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "egg-bhurji", name: "Egg Bhurji", category: "Main Course", price: 110, isVeg: false, spiceLevel: "Medium", prepTime: "18 mins" },
  { id: "chicken-korma", name: "Chicken Korma", category: "Main Course", price: 190, isVeg: false, spiceLevel: "Medium", prepTime: "45 mins" },
  { id: "chicken-masala", name: "Chicken Masala", category: "Main Course", price: 180, isVeg: false, spiceLevel: "Hot", prepTime: "40 mins" },
  { id: "chicken-do-pyaza", name: "Chicken Do Pyaza", category: "Main Course", price: 185, isVeg: false, spiceLevel: "Medium", prepTime: "40 mins" },
  { id: "mutton-keema", name: "Mutton Keema", category: "Main Course", price: 220, isVeg: false, spiceLevel: "Hot", prepTime: "45 mins" },
  { id: "mutton-rogan-style-curry", name: "Mutton Rogan Style Curry", category: "Main Course", price: 240, isVeg: false, spiceLevel: "Hot", prepTime: "55 mins" },
  { id: "fish-curry-bihari-style", name: "Fish Curry Bihari Style", category: "Main Course", price: 190, isVeg: false, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "plain-khichdi", name: "Plain Khichdi", category: "Rice & Biryani", price: 100, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "masala-khichdi", name: "Masala Khichdi", category: "Rice & Biryani", price: 120, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "veg-pulao", name: "Veg Pulao", category: "Rice & Biryani", price: 130, isVeg: true, spiceLevel: "Mild", prepTime: "30 mins" },
  { id: "peas-pulao", name: "Peas Pulao", category: "Rice & Biryani", price: 120, isVeg: true, spiceLevel: "Mild", prepTime: "30 mins" },
  { id: "ghee-rice", name: "Ghee Rice", category: "Rice & Biryani", price: 110, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "lemon-rice", name: "Lemon Rice", category: "Rice & Biryani", price: 110, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "curd-rice", name: "Curd Rice", category: "Rice & Biryani", price: 100, isVeg: true, spiceLevel: "Mild", prepTime: "20 mins" },
  { id: "chicken-biryani", name: "Chicken Biryani", category: "Rice & Biryani", price: 210, isVeg: false, spiceLevel: "Hot", prepTime: "50 mins", isBestseller: true },
  { id: "veg-biryani", name: "Veg Biryani", category: "Rice & Biryani", price: 160, isVeg: true, spiceLevel: "Medium", prepTime: "45 mins" },
  { id: "egg-biryani", name: "Egg Biryani", category: "Rice & Biryani", price: 170, isVeg: false, spiceLevel: "Medium", prepTime: "45 mins" },
  { id: "mutton-biryani", name: "Mutton Biryani", category: "Rice & Biryani", price: 260, isVeg: false, spiceLevel: "Hot", prepTime: "60 mins" },
  { id: "tawa-paratha", name: "Tawa Paratha", category: "Breads", price: 30, isVeg: true, spiceLevel: "Mild", prepTime: "12 mins" },
  { id: "lachha-paratha", name: "Lachha Paratha", category: "Breads", price: 45, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "aloo-paratha", name: "Aloo Paratha", category: "Breads", price: 60, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "paneer-paratha", name: "Paneer Paratha", category: "Breads", price: 80, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "gobhi-paratha", name: "Gobhi Paratha", category: "Breads", price: 65, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "sattu-paratha-only", name: "Sattu Paratha Only", category: "Breads", price: 70, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "plain-poori", name: "Plain Poori", category: "Breads", price: 40, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "bedmi-poori", name: "Bedmi Poori", category: "Breads", price: 60, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "garlic-naan", name: "Garlic Naan", category: "Breads", price: 50, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "butter-naan", name: "Butter Naan", category: "Breads", price: 50, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "tandoori-roti", name: "Tandoori Roti", category: "Breads", price: 25, isVeg: true, spiceLevel: "Mild", prepTime: "12 mins" },
  { id: "champaran-chicken", name: "Champaran Chicken", category: "Regional Delights", price: 220, isVeg: false, spiceLevel: "Hot", prepTime: "55 mins", isBestseller: true },
  { id: "champaran-mutton", name: "Champaran Mutton", category: "Regional Delights", price: 280, isVeg: false, spiceLevel: "Hot", prepTime: "65 mins", isBestseller: true },
  { id: "bihari-fish-curry", name: "Bihari Fish Curry", category: "Regional Delights", price: 200, isVeg: false, spiceLevel: "Medium", prepTime: "40 mins" },
  { id: "sattu-stuffed-litti", name: "Sattu Stuffed Litti", category: "Regional Delights", price: 90, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "dhuska", name: "Dhuska", category: "Regional Delights", price: 80, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins" },
  { id: "peetha", name: "Peetha", category: "Regional Delights", price: 90, isVeg: true, spiceLevel: "Mild", prepTime: "35 mins" },
  { id: "dal-peetha", name: "Dal Peetha", category: "Regional Delights", price: 100, isVeg: true, spiceLevel: "Medium", prepTime: "40 mins" },
  { id: "chana-dal-pitha", name: "Chana Dal Pitha", category: "Regional Delights", price: 100, isVeg: true, spiceLevel: "Medium", prepTime: "40 mins" },
  { id: "bihari-kabab", name: "Bihari Kabab", category: "Regional Delights", price: 210, isVeg: false, spiceLevel: "Hot", prepTime: "45 mins" },
  { id: "makhana-kheer-regional", name: "Makhana Kheer", category: "Regional Delights", price: 85, isVeg: true, spiceLevel: "Mild", prepTime: "30 mins" },
  { id: "buxar-style-chura-dahi", name: "Buxar Style Chura Dahi", category: "Regional Delights", price: 75, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "dahi-chura-jaggery-bowl-regional", name: "Dahi Chura Jaggery Bowl", category: "Regional Delights", price: 80, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "banarasi-tamatar-chaat", name: "Banarasi Tamatar Chaat", category: "Regional Delights", price: 80, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins" },
  { id: "banarasi-aloo-dum", name: "Banarasi Aloo Dum", category: "Regional Delights", price: 100, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "nimona", name: "Nimona", category: "Regional Delights", price: 120, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "tehri", name: "Tehri", category: "Regional Delights", price: 130, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "bedmi-poori-aloo", name: "Bedmi Poori Aloo", category: "Regional Delights", price: 130, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "onion-salad", name: "Onion Salad", category: "Sides", price: 20, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "green-salad", name: "Green Salad", category: "Sides", price: 35, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "masala-onion", name: "Masala Onion", category: "Sides", price: 25, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "roasted-papad-masala", name: "Roasted Papad Masala", category: "Sides", price: 25, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "garlic-chutney", name: "Garlic Chutney", category: "Sides", price: 20, isVeg: true, spiceLevel: "Hot", prepTime: "Instant" },
  { id: "tomato-chutney", name: "Tomato Chutney", category: "Sides", price: 20, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "sattu-chutney", name: "Sattu Chutney", category: "Sides", price: 20, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "mint-raita", name: "Mint Raita", category: "Sides", price: 35, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "boondi-raita", name: "Boondi Raita", category: "Sides", price: 35, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-rice-side", name: "Extra Rice", category: "Sides", price: 40, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-roti-side", name: "Extra Roti", category: "Sides", price: 15, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "makhana-kheer-dessert", name: "Makhana Kheer", category: "Desserts", price: 85, isVeg: true, spiceLevel: "Mild", prepTime: "30 mins", isBestseller: true },
  { id: "sevai-kheer", name: "Sevai Kheer", category: "Desserts", price: 70, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "suji-halwa", name: "Suji Halwa", category: "Desserts", price: 65, isVeg: true, spiceLevel: "Mild", prepTime: "20 mins" },
  { id: "gajar-halwa", name: "Gajar Halwa", category: "Desserts", price: 90, isVeg: true, spiceLevel: "Mild", prepTime: "35 mins" },
  { id: "moong-dal-halwa", name: "Moong Dal Halwa", category: "Desserts", price: 95, isVeg: true, spiceLevel: "Mild", prepTime: "40 mins" },
  { id: "besan-ladoo", name: "Besan Ladoo", category: "Desserts", price: 60, isVeg: true, spiceLevel: "Mild", prepTime: "20 mins" },
  { id: "motichoor-ladoo", name: "Motichoor Ladoo", category: "Desserts", price: 65, isVeg: true, spiceLevel: "Mild", prepTime: "20 mins" },
  { id: "kalakand", name: "Kalakand", category: "Desserts", price: 75, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "peda", name: "Peda", category: "Desserts", price: 60, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "sandesh", name: "Sandesh", category: "Desserts", price: 70, isVeg: true, spiceLevel: "Mild", prepTime: "20 mins" },
  { id: "rajbhog", name: "Rajbhog", category: "Desserts", price: 80, isVeg: true, spiceLevel: "Mild", prepTime: "20 mins" },
  { id: "rabri-jalebi", name: "Rabri Jalebi", category: "Desserts", price: 95, isVeg: true, spiceLevel: "Mild", prepTime: "20 mins" },
  { id: "dahi-chura-gud-bowl", name: "Dahi Chura Gud Bowl", category: "Desserts", price: 80, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "malai-toast", name: "Malai Toast", category: "Desserts", price: 75, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "shahi-tukda", name: "Shahi Tukda", category: "Desserts", price: 90, isVeg: true, spiceLevel: "Mild", prepTime: "25 mins" },
  { id: "jal-jeera", name: "Jal Jeera", category: "Beverages", price: 35, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "masala-chaas", name: "Masala Chaas", category: "Beverages", price: 40, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "rose-lassi", name: "Rose Lassi", category: "Beverages", price: 55, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "mango-lassi", name: "Mango Lassi", category: "Beverages", price: 60, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "gur-sharbat", name: "Gur Sharbat", category: "Beverages", price: 40, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "bel-sharbat", name: "Bel Sharbat", category: "Beverages", price: 50, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "badam-milk", name: "Badam Milk", category: "Beverages", price: 65, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "hot-haldi-doodh", name: "Hot Haldi Doodh", category: "Beverages", price: 55, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "kulhad-chai", name: "Kulhad Chai", category: "Beverages", price: 35, isVeg: true, spiceLevel: "Mild", prepTime: "Instant", isBestseller: true },
  { id: "ginger-chai", name: "Ginger Chai", category: "Beverages", price: 30, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "elaichi-chai", name: "Elaichi Chai", category: "Beverages", price: 30, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-salad", name: "Extra Salad", category: "Add-ons", price: 20, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-rice-bowl", name: "Extra Rice Bowl", category: "Add-ons", price: 40, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-gravy", name: "Extra Gravy", category: "Add-ons", price: 35, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "extra-dal", name: "Extra Dal", category: "Add-ons", price: 45, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-chokha", name: "Extra Chokha", category: "Add-ons", price: 45, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "extra-litti", name: "Extra Litti", category: "Add-ons", price: 30, isVeg: true, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "extra-poori", name: "Extra Poori", category: "Add-ons", price: 25, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-paratha", name: "Extra Paratha", category: "Add-ons", price: 35, isVeg: true, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-boiled-egg", name: "Extra Boiled Egg", category: "Add-ons", price: 25, isVeg: false, spiceLevel: "Mild", prepTime: "Instant" },
  { id: "extra-chicken-piece", name: "Extra Chicken Piece", category: "Add-ons", price: 70, isVeg: false, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "extra-mutton-piece", name: "Extra Mutton Piece", category: "Add-ons", price: 90, isVeg: false, spiceLevel: "Medium", prepTime: "Instant" },
  { id: "grilled-chicken-brown-rice-bowl", name: "Grilled Chicken Brown Rice Bowl", category: "Gym Meals", price: 230, isVeg: false, spiceLevel: "Medium", prepTime: "35 mins", isBestseller: true },
  { id: "chicken-quinoa-protein-bowl", name: "Chicken Quinoa Protein Bowl", category: "Gym Meals", price: 260, isVeg: false, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "egg-white-bhurji-box", name: "Egg White Bhurji Box", category: "Gym Meals", price: 150, isVeg: false, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "boiled-egg-sprout-salad", name: "Boiled Egg Sprout Salad", category: "Gym Meals", price: 140, isVeg: false, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "paneer-protein-bowl", name: "Paneer Protein Bowl", category: "Gym Meals", price: 210, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins", isBestseller: true },
  { id: "tofu-bhurji-millet-bowl", name: "Tofu Bhurji Millet Bowl", category: "Gym Meals", price: 210, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins" },
  { id: "sprouts-chana-power-bowl", name: "Sprouts Chana Power Bowl", category: "Gym Meals", price: 130, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins" },
  { id: "sattu-protein-shake", name: "Sattu Protein Shake", category: "Gym Meals", price: 90, isVeg: true, spiceLevel: "Mild", prepTime: "Instant", isBestseller: true },
  { id: "oats-sattu-breakfast-bowl", name: "Oats Sattu Breakfast Bowl", category: "Gym Meals", price: 120, isVeg: true, spiceLevel: "Mild", prepTime: "12 mins" },
  { id: "high-protein-veg-thali", name: "High Protein Veg Thali", category: "Gym Meals", price: 220, isVeg: true, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "lean-chicken-roti-meal", name: "Lean Chicken Roti Meal", category: "Gym Meals", price: 230, isVeg: false, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "fish-protein-rice-bowl", name: "Fish Protein Rice Bowl", category: "Gym Meals", price: 230, isVeg: false, spiceLevel: "Medium", prepTime: "35 mins" },
  { id: "air-fryer-litti", name: "Air Fryer Litti", category: "Air Fryer Specials", price: 100, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins", isBestseller: true },
  { id: "air-fryer-samosa", name: "Air Fryer Samosa", category: "Air Fryer Specials", price: 55, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins", isBestseller: true },
  { id: "air-fryer-kachori", name: "Air Fryer Kachori", category: "Air Fryer Specials", price: 60, isVeg: true, spiceLevel: "Medium", prepTime: "22 mins" },
  { id: "air-fryer-paneer-tikka", name: "Air Fryer Paneer Tikka", category: "Air Fryer Specials", price: 150, isVeg: true, spiceLevel: "Medium", prepTime: "25 mins", isBestseller: true },
  { id: "air-fryer-chicken-tikka", name: "Air Fryer Chicken Tikka", category: "Air Fryer Specials", price: 180, isVeg: false, spiceLevel: "Hot", prepTime: "30 mins", isBestseller: true },
  { id: "air-fryer-fish-tikka", name: "Air Fryer Fish Tikka", category: "Air Fryer Specials", price: 190, isVeg: false, spiceLevel: "Medium", prepTime: "28 mins" },
  { id: "air-fryer-aloo-tikki", name: "Air Fryer Aloo Tikki", category: "Air Fryer Specials", price: 70, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "air-fryer-makhana-chivda", name: "Air Fryer Makhana Chivda", category: "Air Fryer Specials", price: 80, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "air-fryer-moong-dal-pakora", name: "Air Fryer Moong Dal Pakora", category: "Air Fryer Specials", price: 85, isVeg: true, spiceLevel: "Medium", prepTime: "22 mins" },
  { id: "air-fryer-bread-pakora", name: "Air Fryer Bread Pakora", category: "Air Fryer Specials", price: 75, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "air-fryer-masala-fries", name: "Air Fryer Masala Fries", category: "Air Fryer Specials", price: 90, isVeg: true, spiceLevel: "Medium", prepTime: "18 mins" },
  { id: "air-fryer-veg-cutlet", name: "Air Fryer Veg Cutlet", category: "Air Fryer Specials", price: 75, isVeg: true, spiceLevel: "Medium", prepTime: "20 mins" },
  { id: "ten-min-sattu-chaas-bowl", name: "10 Min Sattu Chaas Bowl", category: "Quick Meals", price: 90, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins", isBestseller: true },
  { id: "ten-min-curd-rice-cup", name: "10 Min Curd Rice Cup", category: "Quick Meals", price: 95, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "ten-min-sprout-chaat-cup", name: "10 Min Sprout Chaat Cup", category: "Quick Meals", price: 85, isVeg: true, spiceLevel: "Medium", prepTime: "10 mins" },
  { id: "ten-min-boiled-egg-chaat", name: "10 Min Boiled Egg Chaat", category: "Quick Meals", price: 95, isVeg: false, spiceLevel: "Medium", prepTime: "10 mins" },
  { id: "ten-min-poha-cup", name: "10 Min Poha Cup", category: "Quick Meals", price: 80, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "ten-min-masala-oats", name: "10 Min Masala Oats", category: "Quick Meals", price: 90, isVeg: true, spiceLevel: "Medium", prepTime: "10 mins" },
  { id: "ten-min-paneer-salad-box", name: "10 Min Paneer Salad Box", category: "Quick Meals", price: 130, isVeg: true, spiceLevel: "Mild", prepTime: "10 mins" },
  { id: "ten-min-chana-salad-box", name: "10 Min Chana Salad Box", category: "Quick Meals", price: 100, isVeg: true, spiceLevel: "Medium", prepTime: "10 mins" },
  { id: "fifteen-min-egg-bhurji-roti", name: "15 Min Egg Bhurji Roti", category: "Quick Meals", price: 130, isVeg: false, spiceLevel: "Medium", prepTime: "15 mins", isBestseller: true },
  { id: "fifteen-min-paneer-bhurji-roti", name: "15 Min Paneer Bhurji Roti", category: "Quick Meals", price: 150, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins", isBestseller: true },
  { id: "fifteen-min-aloo-jeera-roti", name: "15 Min Aloo Jeera Roti", category: "Quick Meals", price: 110, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "fifteen-min-dal-chawal-cup", name: "15 Min Dal Chawal Cup", category: "Quick Meals", price: 110, isVeg: true, spiceLevel: "Mild", prepTime: "15 mins" },
  { id: "fifteen-min-rajma-rice-mini", name: "15 Min Rajma Rice Mini", category: "Quick Meals", price: 125, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins" },
  { id: "fifteen-min-chole-rice-mini", name: "15 Min Chole Rice Mini", category: "Quick Meals", price: 125, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins" },
  { id: "fifteen-min-chicken-keema-wrap", name: "15 Min Chicken Keema Wrap", category: "Quick Meals", price: 160, isVeg: false, spiceLevel: "Hot", prepTime: "15 mins" },
  { id: "fifteen-min-veg-tawa-wrap", name: "15 Min Veg Tawa Wrap", category: "Quick Meals", price: 120, isVeg: true, spiceLevel: "Medium", prepTime: "15 mins" },
  { id: "thirty-min-mini-veg-thali", name: "30 Min Mini Veg Thali", category: "Quick Meals", price: 150, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins", isBestseller: true },
  { id: "thirty-min-mini-chicken-thali", name: "30 Min Mini Chicken Thali", category: "Quick Meals", price: 210, isVeg: false, spiceLevel: "Hot", prepTime: "30 mins", isBestseller: true },
  { id: "thirty-min-kadhi-chawal-bowl", name: "30 Min Kadhi Chawal Bowl", category: "Quick Meals", price: 140, isVeg: true, spiceLevel: "Mild", prepTime: "30 mins" },
  { id: "thirty-min-paneer-rice-bowl", name: "30 Min Paneer Rice Bowl", category: "Quick Meals", price: 170, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "thirty-min-chicken-rice-bowl", name: "30 Min Chicken Rice Bowl", category: "Quick Meals", price: 190, isVeg: false, spiceLevel: "Hot", prepTime: "30 mins" },
  { id: "thirty-min-sattu-paratha-combo", name: "30 Min Sattu Paratha Combo", category: "Quick Meals", price: 140, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
  { id: "thirty-min-millet-khichdi", name: "30 Min Millet Khichdi", category: "Quick Meals", price: 150, isVeg: true, spiceLevel: "Mild", prepTime: "30 mins" },
  { id: "thirty-min-air-fryer-litti-meal", name: "30 Min Air Fryer Litti Meal", category: "Quick Meals", price: 160, isVeg: true, spiceLevel: "Medium", prepTime: "30 mins" },
];

export const additionalMenuData: Dish[] = additionalDishInputs.map(buildDish);
