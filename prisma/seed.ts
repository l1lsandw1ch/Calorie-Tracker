import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with sample data...");

  // Sample user settings
  const settings = await prisma.userSettings.upsert({
    where: { userId: "demo-user-1" },
    update: {},
    create: {
      userId: "demo-user-1",
      calorieGoal: 2000,
      proteinGoal: 150,
      carbsGoal: 200,
      fatGoal: 65,
    },
  });

  console.log("Created user settings:", settings.id);

  // Sample meal 1 - breakfast
  const meal1 = await prisma.meal.create({
    data: {
      userId: "demo-user-1",
      category: "breakfast",
      name: "Morning Breakfast",
      totalCalories: 485,
      totalProtein: 28,
      totalCarbs: 52,
      totalFat: 18,
      totalGrams: 380,
      loggedAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
      items: {
        create: [
          {
            name: "Scrambled Eggs",
            grams: 150,
            calories: 220,
            protein: 18,
            carbs: 2,
            fat: 16,
            confidence: 0.95,
            caloriesPer100g: 147,
            proteinPer100g: 12,
            carbsPer100g: 1.3,
            fatPer100g: 10.7,
          },
          {
            name: "Whole Wheat Toast",
            grams: 60,
            calories: 158,
            protein: 6,
            carbs: 30,
            fat: 2,
            confidence: 0.92,
            caloriesPer100g: 263,
            proteinPer100g: 10,
            carbsPer100g: 50,
            fatPer100g: 3.3,
          },
          {
            name: "Orange Juice",
            grams: 170,
            calories: 83,
            protein: 1.3,
            carbs: 19.4,
            fat: 0.4,
            confidence: 0.88,
            caloriesPer100g: 49,
            proteinPer100g: 0.8,
            carbsPer100g: 11.4,
            fatPer100g: 0.2,
          },
          {
            name: "Avocado",
            grams: 50,
            calories: 80,
            protein: 1,
            carbs: 4.5,
            fat: 7.5,
            confidence: 0.9,
            caloriesPer100g: 160,
            proteinPer100g: 2,
            carbsPer100g: 9,
            fatPer100g: 15,
          },
        ],
      },
    },
  });

  // Sample meal 2 - lunch
  const meal2 = await prisma.meal.create({
    data: {
      userId: "demo-user-1",
      category: "lunch",
      name: "Chicken Salad Lunch",
      totalCalories: 620,
      totalProtein: 45,
      totalCarbs: 55,
      totalFat: 22,
      totalGrams: 520,
      loggedAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      items: {
        create: [
          {
            name: "Grilled Chicken Breast",
            grams: 180,
            calories: 297,
            protein: 56,
            carbs: 0,
            fat: 6.5,
            confidence: 0.93,
            caloriesPer100g: 165,
            proteinPer100g: 31,
            carbsPer100g: 0,
            fatPer100g: 3.6,
          },
          {
            name: "Mixed Greens",
            grams: 100,
            calories: 25,
            protein: 2,
            carbs: 4,
            fat: 0.5,
            confidence: 0.85,
            caloriesPer100g: 25,
            proteinPer100g: 2,
            carbsPer100g: 4,
            fatPer100g: 0.5,
          },
          {
            name: "Cherry Tomatoes",
            grams: 80,
            calories: 14,
            protein: 0.7,
            carbs: 3,
            fat: 0.15,
            confidence: 0.92,
            caloriesPer100g: 18,
            proteinPer100g: 0.9,
            carbsPer100g: 3.9,
            fatPer100g: 0.2,
          },
          {
            name: "Brown Rice",
            grams: 160,
            calories: 284,
            protein: 5.9,
            carbs: 59,
            fat: 2.5,
            confidence: 0.87,
            caloriesPer100g: 178,
            proteinPer100g: 3.7,
            carbsPer100g: 37,
            fatPer100g: 1.6,
          },
        ],
      },
    },
  });

  console.log("Created meals:", meal1.id, meal2.id);
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
