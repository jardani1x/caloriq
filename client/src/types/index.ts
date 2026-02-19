export interface User {
  id: string;
  email: string;
}

export interface Food {
  id: string;
  name: string;
  brand: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  source: string;
}

export interface FoodLog {
  id: string;
  userId: string;
  foodId: string;
  date: string;
  grams: number;
  food: Food;
}

export interface WeightLog {
  id: string;
  userId: string;
  date: string;
  weight: number;
}

export interface UserSettings {
  id: string;
  userId: string;
  weightUnit: string;
  calorieGoal: number;
  proteinGoal: number;
  carbGoal: number;
  fatGoal: number;
}

export interface DashboardData {
  todayCalories: number;
  todayMacros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  weeklyData: {
    date: string;
    calories: number;
    avg7d: number;
  }[];
  weightData: {
    date: string;
    weight: number;
  }[];
}
