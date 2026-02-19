import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const foods = [
  { name: 'Chicken Breast', brand: null, calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  { name: 'Brown Rice', brand: null, calories: 111, protein: 2.6, carbs: 23, fat: 0.9, fiber: 1.8 },
  { name: 'White Rice', brand: null, calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 },
  { name: 'Eggs', brand: null, calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 },
  { name: 'Banana', brand: null, calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6 },
  { name: 'Oats', brand: null, calories: 389, protein: 16.9, carbs: 66, fat: 6.9, fiber: 10.6 },
  { name: 'Broccoli', brand: null, calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6 },
  { name: 'Salmon', brand: null, calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0 },
  { name: 'Greek Yogurt', brand: null, calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0 },
  { name: 'Almonds', brand: null, calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12.5 },
  { name: 'Sweet Potato', brand: null, calories: 86, protein: 1.6, carbs: 20, fat: 0.1, fiber: 3 },
  { name: 'Avocado', brand: null, calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 7 },
  { name: 'Tuna', brand: null, calories: 132, protein: 28, carbs: 0, fat: 1, fiber: 0 },
  { name: 'Beef Steak', brand: null, calories: 271, protein: 26, carbs: 0, fat: 19, fiber: 0 },
  { name: 'Quinoa', brand: null, calories: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8 },
  { name: 'Lentils', brand: null, calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 7.9 },
  { name: 'Spinach', brand: null, calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2 },
  { name: 'Cottage Cheese', brand: null, calories: 98, protein: 11, carbs: 3.4, fat: 4.3, fiber: 0 },
  { name: 'Whole Wheat Bread', brand: null, calories: 247, protein: 13, carbs: 41, fat: 3.4, fiber: 7 },
  { name: 'Peanut Butter', brand: null, calories: 588, protein: 25, carbs: 20, fat: 50, fiber: 6 },
  { name: 'Apple', brand: null, calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4 },
  { name: 'Orange', brand: null, calories: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4 },
  { name: 'Milk', brand: null, calories: 42, protein: 3.4, carbs: 5, fat: 1, fiber: 0 },
  { name: 'Cheddar Cheese', brand: null, calories: 403, protein: 25, carbs: 1.3, fat: 33, fiber: 0 },
  { name: 'Pasta', brand: null, calories: 131, protein: 5, carbs: 25, fat: 1.1, fiber: 1.8 },
  { name: 'Ground Beef', brand: null, calories: 250, protein: 26, carbs: 0, fat: 15, fiber: 0 },
  { name: 'Shrimp', brand: null, calories: 85, protein: 20, carbs: 0, fat: 0.5, fiber: 0 },
  { name: 'Turkey Breast', brand: null, calories: 135, protein: 30, carbs: 0, fat: 1, fiber: 0 },
  { name: 'Tofu', brand: null, calories: 76, protein: 8, carbs: 1.9, fat: 4.8, fiber: 0.3 },
  { name: 'Blueberries', brand: null, calories: 57, protein: 0.7, carbs: 14, fat: 0.3, fiber: 2.4 },
  { name: 'Strawberries', brand: null, calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3, fiber: 2 },
  { name: 'Carrots', brand: null, calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8 },
  { name: 'Bell Pepper', brand: null, calories: 31, protein: 1, carbs: 6, fat: 0.3, fiber: 2.1 },
  { name: 'Onion', brand: null, calories: 40, protein: 1.1, carbs: 9, fat: 0.1, fiber: 1.7 },
  { name: 'Tomato', brand: null, calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2 },
  { name: 'Cucumber', brand: null, calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1, fiber: 0.5 },
  { name: 'Mushrooms', brand: null, calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1 },
  { name: 'Cauliflower', brand: null, calories: 25, protein: 1.9, carbs: 5, fat: 0.3, fiber: 2 },
  { name: 'Asparagus', brand: null, calories: 20, protein: 2.2, carbs: 3.9, fat: 0.1, fiber: 2.1 },
  { name: 'Green Beans', brand: null, calories: 31, protein: 1.8, carbs: 7, fat: 0.1, fiber: 3.4 },
  { name: 'Zucchini', brand: null, calories: 17, protein: 1.2, carbs: 3.1, fat: 0.3, fiber: 1 },
  { name: 'Egg Whites', brand: null, calories: 52, protein: 11, carbs: 0.7, fat: 0.2, fiber: 0 },
  { name: 'Whey Protein', brand: null, calories: 120, protein: 24, carbs: 3, fat: 1, fiber: 0 },
  { name: 'Olive Oil', brand: null, calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0 },
  { name: 'Coconut Oil', brand: null, calories: 862, protein: 0, carbs: 0, fat: 100, fiber: 0 },
  { name: 'Honey', brand: null, calories: 304, protein: 0.3, carbs: 82, fat: 0, fiber: 0.2 },
  { name: 'Dark Chocolate', brand: null, calories: 546, protein: 5, carbs: 60, fat: 31, fiber: 7 },
  { name: 'Granola', brand: null, calories: 471, protein: 10, carbs: 64, fat: 20, fiber: 7 },
  { name: 'Hummus', brand: null, calories: 166, protein: 8, carbs: 14, fat: 10, fiber: 6 },
  { name: 'Chickpeas', brand: null, calories: 164, protein: 9, carbs: 27, fat: 2.6, fiber: 7.6 },
  { name: 'Black Beans', brand: null, calories: 132, protein: 9, carbs: 24, fat: 0.5, fiber: 8.7 },
];

async function main() {
  console.log('Seeding database...');
  
  for (const food of foods) {
    await prisma.food.create({
      data: food,
    });
  }
  
  console.log(`Seeded ${foods.length} foods`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
