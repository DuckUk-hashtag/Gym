import { Exercise } from '../types';

export const DEFAULT_EXERCISES: Exercise[] = [
  // Chest
  { id: 'ex-001', name: 'Bench Press', category: 'strength', primaryMuscle: 'chest', secondaryMuscles: ['triceps', 'shoulders'], isCustom: false },
  { id: 'ex-002', name: 'Incline Bench Press', category: 'strength', primaryMuscle: 'chest', secondaryMuscles: ['triceps', 'shoulders'], isCustom: false },
  { id: 'ex-003', name: 'Decline Bench Press', category: 'strength', primaryMuscle: 'chest', secondaryMuscles: ['triceps'], isCustom: false },
  { id: 'ex-004', name: 'Dumbbell Flyes', category: 'strength', primaryMuscle: 'chest', secondaryMuscles: ['shoulders'], isCustom: false },
  { id: 'ex-005', name: 'Cable Crossover', category: 'strength', primaryMuscle: 'chest', secondaryMuscles: [], isCustom: false },
  { id: 'ex-006', name: 'Push-ups', category: 'strength', primaryMuscle: 'chest', secondaryMuscles: ['triceps', 'core'], isCustom: false },
  { id: 'ex-007', name: 'Dips', category: 'strength', primaryMuscle: 'chest', secondaryMuscles: ['triceps', 'shoulders'], isCustom: false },

  // Back
  { id: 'ex-008', name: 'Deadlift', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['hamstrings', 'glutes', 'core'], isCustom: false },
  { id: 'ex-009', name: 'Pull-ups', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['biceps'], isCustom: false },
  { id: 'ex-010', name: 'Barbell Row', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'core'], isCustom: false },
  { id: 'ex-011', name: 'Seated Cable Row', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['biceps'], isCustom: false },
  { id: 'ex-012', name: 'Lat Pulldown', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['biceps'], isCustom: false },
  { id: 'ex-013', name: 'T-Bar Row', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'core'], isCustom: false },
  { id: 'ex-014', name: 'Single Arm Dumbbell Row', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['biceps'], isCustom: false },
  { id: 'ex-015', name: 'Face Pull', category: 'strength', primaryMuscle: 'back', secondaryMuscles: ['shoulders'], isCustom: false },

  // Shoulders
  { id: 'ex-016', name: 'Overhead Press', category: 'strength', primaryMuscle: 'shoulders', secondaryMuscles: ['triceps', 'core'], isCustom: false },
  { id: 'ex-017', name: 'Dumbbell Shoulder Press', category: 'strength', primaryMuscle: 'shoulders', secondaryMuscles: ['triceps'], isCustom: false },
  { id: 'ex-018', name: 'Lateral Raises', category: 'strength', primaryMuscle: 'shoulders', secondaryMuscles: [], isCustom: false },
  { id: 'ex-019', name: 'Front Raises', category: 'strength', primaryMuscle: 'shoulders', secondaryMuscles: [], isCustom: false },
  { id: 'ex-020', name: 'Rear Delt Flyes', category: 'strength', primaryMuscle: 'shoulders', secondaryMuscles: ['back'], isCustom: false },
  { id: 'ex-021', name: 'Arnold Press', category: 'strength', primaryMuscle: 'shoulders', secondaryMuscles: ['triceps'], isCustom: false },
  { id: 'ex-022', name: 'Shrugs', category: 'strength', primaryMuscle: 'shoulders', secondaryMuscles: [], isCustom: false },

  // Biceps
  { id: 'ex-023', name: 'Barbell Curl', category: 'strength', primaryMuscle: 'biceps', secondaryMuscles: ['forearms'], isCustom: false },
  { id: 'ex-024', name: 'Dumbbell Curl', category: 'strength', primaryMuscle: 'biceps', secondaryMuscles: ['forearms'], isCustom: false },
  { id: 'ex-025', name: 'Hammer Curl', category: 'strength', primaryMuscle: 'biceps', secondaryMuscles: ['forearms'], isCustom: false },
  { id: 'ex-026', name: 'Preacher Curl', category: 'strength', primaryMuscle: 'biceps', secondaryMuscles: [], isCustom: false },
  { id: 'ex-027', name: 'Incline Dumbbell Curl', category: 'strength', primaryMuscle: 'biceps', secondaryMuscles: [], isCustom: false },
  { id: 'ex-028', name: 'Cable Curl', category: 'strength', primaryMuscle: 'biceps', secondaryMuscles: [], isCustom: false },

  // Triceps
  { id: 'ex-029', name: 'Tricep Pushdown', category: 'strength', primaryMuscle: 'triceps', secondaryMuscles: [], isCustom: false },
  { id: 'ex-030', name: 'Skull Crushers', category: 'strength', primaryMuscle: 'triceps', secondaryMuscles: [], isCustom: false },
  { id: 'ex-031', name: 'Overhead Tricep Extension', category: 'strength', primaryMuscle: 'triceps', secondaryMuscles: [], isCustom: false },
  { id: 'ex-032', name: 'Close Grip Bench Press', category: 'strength', primaryMuscle: 'triceps', secondaryMuscles: ['chest'], isCustom: false },
  { id: 'ex-033', name: 'Tricep Kickbacks', category: 'strength', primaryMuscle: 'triceps', secondaryMuscles: [], isCustom: false },

  // Legs
  { id: 'ex-034', name: 'Squat', category: 'strength', primaryMuscle: 'quads', secondaryMuscles: ['hamstrings', 'glutes', 'core'], isCustom: false },
  { id: 'ex-035', name: 'Front Squat', category: 'strength', primaryMuscle: 'quads', secondaryMuscles: ['core'], isCustom: false },
  { id: 'ex-036', name: 'Leg Press', category: 'strength', primaryMuscle: 'quads', secondaryMuscles: ['hamstrings', 'glutes'], isCustom: false },
  { id: 'ex-037', name: 'Lunges', category: 'strength', primaryMuscle: 'quads', secondaryMuscles: ['hamstrings', 'glutes'], isCustom: false },
  { id: 'ex-038', name: 'Bulgarian Split Squat', category: 'strength', primaryMuscle: 'quads', secondaryMuscles: ['glutes', 'hamstrings'], isCustom: false },
  { id: 'ex-039', name: 'Leg Extension', category: 'strength', primaryMuscle: 'quads', secondaryMuscles: [], isCustom: false },
  { id: 'ex-040', name: 'Romanian Deadlift', category: 'strength', primaryMuscle: 'hamstrings', secondaryMuscles: ['glutes', 'back'], isCustom: false },
  { id: 'ex-041', name: 'Leg Curl', category: 'strength', primaryMuscle: 'hamstrings', secondaryMuscles: [], isCustom: false },
  { id: 'ex-042', name: 'Hip Thrust', category: 'strength', primaryMuscle: 'glutes', secondaryMuscles: ['hamstrings'], isCustom: false },
  { id: 'ex-043', name: 'Glute Bridge', category: 'strength', primaryMuscle: 'glutes', secondaryMuscles: ['hamstrings'], isCustom: false },
  { id: 'ex-044', name: 'Calf Raises', category: 'strength', primaryMuscle: 'calves', secondaryMuscles: [], isCustom: false },
  { id: 'ex-045', name: 'Seated Calf Raises', category: 'strength', primaryMuscle: 'calves', secondaryMuscles: [], isCustom: false },

  // Core
  { id: 'ex-046', name: 'Plank', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },
  { id: 'ex-047', name: 'Crunches', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },
  { id: 'ex-048', name: 'Leg Raises', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },
  { id: 'ex-049', name: 'Russian Twists', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },
  { id: 'ex-050', name: 'Ab Wheel Rollout', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },
  { id: 'ex-051', name: 'Cable Crunch', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },
  { id: 'ex-052', name: 'Hanging Leg Raises', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },
  { id: 'ex-053', name: 'Dead Bug', category: 'strength', primaryMuscle: 'core', secondaryMuscles: [], isCustom: false },

  // Cardio
  { id: 'ex-054', name: 'Running', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: ['quads', 'hamstrings', 'calves'], isCustom: false },
  { id: 'ex-055', name: 'Cycling', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: ['quads', 'hamstrings'], isCustom: false },
  { id: 'ex-056', name: 'Rowing', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: ['back', 'biceps'], isCustom: false },
  { id: 'ex-057', name: 'Jump Rope', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: ['calves'], isCustom: false },
  { id: 'ex-058', name: 'Elliptical', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: [], isCustom: false },
  { id: 'ex-059', name: 'Stair Climber', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: ['quads', 'glutes'], isCustom: false },
  { id: 'ex-060', name: 'HIIT', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: ['full_body'], isCustom: false },
  { id: 'ex-061', name: 'Swimming', category: 'cardio', primaryMuscle: 'cardio', secondaryMuscles: ['full_body'], isCustom: false },

  // Full body / compound
  { id: 'ex-062', name: 'Clean and Press', category: 'strength', primaryMuscle: 'full_body', secondaryMuscles: ['shoulders', 'quads', 'back'], isCustom: false },
  { id: 'ex-063', name: 'Kettlebell Swing', category: 'strength', primaryMuscle: 'full_body', secondaryMuscles: ['glutes', 'hamstrings', 'core'], isCustom: false },
  { id: 'ex-064', name: 'Burpees', category: 'cardio', primaryMuscle: 'full_body', secondaryMuscles: ['chest', 'core'], isCustom: false },
  { id: 'ex-065', name: 'Box Jumps', category: 'strength', primaryMuscle: 'quads', secondaryMuscles: ['glutes', 'calves'], isCustom: false },
  { id: 'ex-066', name: 'Battle Ropes', category: 'cardio', primaryMuscle: 'full_body', secondaryMuscles: ['shoulders', 'core'], isCustom: false },
  { id: 'ex-067', name: 'Sled Push', category: 'strength', primaryMuscle: 'full_body', secondaryMuscles: ['quads', 'glutes'], isCustom: false },
  { id: 'ex-068', name: 'Farmers Walk', category: 'strength', primaryMuscle: 'full_body', secondaryMuscles: ['forearms', 'core'], isCustom: false },
  { id: 'ex-069', name: 'Turkish Get-Up', category: 'strength', primaryMuscle: 'full_body', secondaryMuscles: ['core', 'shoulders'], isCustom: false },
  { id: 'ex-070', name: 'Power Clean', category: 'strength', primaryMuscle: 'full_body', secondaryMuscles: ['back', 'quads'], isCustom: false },
];

export const DEFAULT_FOOD_ITEMS = [
  // Proteins
  { id: 'food-001', name: 'Chicken Breast', brand: undefined, servingSize: 100, servingLabel: '100g', macrosPerServing: { calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6 }, isCustom: false },
  { id: 'food-002', name: 'Salmon', brand: undefined, servingSize: 100, servingLabel: '100g', macrosPerServing: { calories: 208, proteinG: 20, carbsG: 0, fatG: 13 }, isCustom: false },
  { id: 'food-003', name: 'Eggs', brand: undefined, servingSize: 50, servingLabel: '1 large egg', macrosPerServing: { calories: 78, proteinG: 6, carbsG: 0.6, fatG: 5 }, isCustom: false },
  { id: 'food-004', name: 'Greek Yogurt', brand: undefined, servingSize: 170, servingLabel: '1 container (170g)', macrosPerServing: { calories: 100, proteinG: 17, carbsG: 6, fatG: 0.7 }, isCustom: false },
  { id: 'food-005', name: 'Tuna (canned)', brand: undefined, servingSize: 85, servingLabel: '3 oz', macrosPerServing: { calories: 109, proteinG: 24, carbsG: 0, fatG: 2.5 }, isCustom: false },
  { id: 'food-006', name: 'Ground Beef (93%)', brand: undefined, servingSize: 100, servingLabel: '100g', macrosPerServing: { calories: 152, proteinG: 26, carbsG: 0, fatG: 6 }, isCustom: false },
  { id: 'food-007', name: 'Cottage Cheese', brand: undefined, servingSize: 226, servingLabel: '1 cup', macrosPerServing: { calories: 206, proteinG: 28, carbsG: 8, fatG: 5 }, isCustom: false },
  { id: 'food-008', name: 'Whey Protein', brand: undefined, servingSize: 30, servingLabel: '1 scoop (30g)', macrosPerServing: { calories: 120, proteinG: 24, carbsG: 3, fatG: 2 }, isCustom: false },
  { id: 'food-009', name: 'Tofu', brand: undefined, servingSize: 100, servingLabel: '100g', macrosPerServing: { calories: 76, proteinG: 8, carbsG: 2, fatG: 4 }, isCustom: false },
  { id: 'food-010', name: 'Turkey Breast', brand: undefined, servingSize: 100, servingLabel: '100g', macrosPerServing: { calories: 135, proteinG: 30, carbsG: 0, fatG: 1 }, isCustom: false },

  // Carbs
  { id: 'food-011', name: 'Brown Rice', brand: undefined, servingSize: 195, servingLabel: '1 cup cooked', macrosPerServing: { calories: 216, proteinG: 5, carbsG: 45, fatG: 1.8 }, isCustom: false },
  { id: 'food-012', name: 'White Rice', brand: undefined, servingSize: 186, servingLabel: '1 cup cooked', macrosPerServing: { calories: 242, proteinG: 4.4, carbsG: 53, fatG: 0.4 }, isCustom: false },
  { id: 'food-013', name: 'Oats', brand: undefined, servingSize: 80, servingLabel: '1 cup dry', macrosPerServing: { calories: 307, proteinG: 11, carbsG: 55, fatG: 5 }, isCustom: false },
  { id: 'food-014', name: 'Sweet Potato', brand: undefined, servingSize: 130, servingLabel: '1 medium', macrosPerServing: { calories: 112, proteinG: 2, carbsG: 26, fatG: 0.1 }, isCustom: false },
  { id: 'food-015', name: 'Banana', brand: undefined, servingSize: 118, servingLabel: '1 medium', macrosPerServing: { calories: 105, proteinG: 1.3, carbsG: 27, fatG: 0.4 }, isCustom: false },
  { id: 'food-016', name: 'Whole Wheat Bread', brand: undefined, servingSize: 28, servingLabel: '1 slice', macrosPerServing: { calories: 69, proteinG: 3.6, carbsG: 12, fatG: 1.1 }, isCustom: false },
  { id: 'food-017', name: 'Pasta', brand: undefined, servingSize: 140, servingLabel: '1 cup cooked', macrosPerServing: { calories: 220, proteinG: 8, carbsG: 43, fatG: 1.3 }, isCustom: false },
  { id: 'food-018', name: 'Quinoa', brand: undefined, servingSize: 185, servingLabel: '1 cup cooked', macrosPerServing: { calories: 222, proteinG: 8, carbsG: 39, fatG: 3.5 }, isCustom: false },

  // Fats
  { id: 'food-019', name: 'Avocado', brand: undefined, servingSize: 150, servingLabel: '1 medium', macrosPerServing: { calories: 240, proteinG: 3, carbsG: 13, fatG: 22 }, isCustom: false },
  { id: 'food-020', name: 'Almonds', brand: undefined, servingSize: 28, servingLabel: '1 oz (28g)', macrosPerServing: { calories: 164, proteinG: 6, carbsG: 6, fatG: 14 }, isCustom: false },
  { id: 'food-021', name: 'Olive Oil', brand: undefined, servingSize: 14, servingLabel: '1 tbsp', macrosPerServing: { calories: 119, proteinG: 0, carbsG: 0, fatG: 13.5 }, isCustom: false },
  { id: 'food-022', name: 'Peanut Butter', brand: undefined, servingSize: 32, servingLabel: '2 tbsp', macrosPerServing: { calories: 190, proteinG: 7, carbsG: 7, fatG: 16 }, isCustom: false },

  // Vegetables
  { id: 'food-023', name: 'Broccoli', brand: undefined, servingSize: 148, servingLabel: '1 cup chopped', macrosPerServing: { calories: 55, proteinG: 3.7, carbsG: 11, fatG: 0.6 }, isCustom: false },
  { id: 'food-024', name: 'Spinach', brand: undefined, servingSize: 30, servingLabel: '1 cup', macrosPerServing: { calories: 7, proteinG: 0.9, carbsG: 1.1, fatG: 0.1 }, isCustom: false },
  { id: 'food-025', name: 'Mixed Vegetables', brand: undefined, servingSize: 130, servingLabel: '1 cup', macrosPerServing: { calories: 65, proteinG: 3, carbsG: 13, fatG: 0.3 }, isCustom: false },

  // Dairy
  { id: 'food-026', name: 'Milk (2%)', brand: undefined, servingSize: 244, servingLabel: '1 cup', macrosPerServing: { calories: 122, proteinG: 8, carbsG: 12, fatG: 5 }, isCustom: false },
  { id: 'food-027', name: 'Cheddar Cheese', brand: undefined, servingSize: 28, servingLabel: '1 oz', macrosPerServing: { calories: 113, proteinG: 7, carbsG: 0.4, fatG: 9 }, isCustom: false },
];
