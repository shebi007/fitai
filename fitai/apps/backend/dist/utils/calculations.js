"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateBMI = calculateBMI;
exports.calculateBMR = calculateBMR;
exports.calculateTDEE = calculateTDEE;
exports.calculateCalorieTarget = calculateCalorieTarget;
exports.calculateMacros = calculateMacros;
exports.generatePlanSummary = generatePlanSummary;
/**
 * Calculates BMI (Body Mass Index) and maps it to a category.
 */
function calculateBMI(weightKg, heightCm) {
    const heightM = heightCm / 100;
    const bmiRaw = weightKg / (heightM ** 2);
    const bmi = Number(bmiRaw.toFixed(2));
    let category;
    if (bmi < 18.5) {
        category = "Underweight";
    }
    else if (bmi < 25) {
        category = "Normal";
    }
    else if (bmi < 30) {
        category = "Overweight";
    }
    else {
        category = "Obese";
    }
    return { bmi, category };
}
/**
 * Calculates BMR (Basal Metabolic Rate) using Mifflin-St Jeor equation.
 */
function calculateBMR(weightKg, heightCm, age, gender) {
    const normalizedGender = gender.toUpperCase();
    if (normalizedGender === "FEMALE") {
        return (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161;
    }
    return (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5;
}
/**
 * Calculates TDEE by applying activity multiplier to BMR.
 */
function calculateTDEE(bmr, activityLevel) {
    const multipliers = {
        SEDENTARY: 1.2,
        LIGHT: 1.375,
        MODERATE: 1.55,
        ACTIVE: 1.725,
        ATHLETE: 1.9,
    };
    const key = activityLevel.toUpperCase();
    const multiplier = multipliers[key] ?? multipliers.SEDENTARY;
    return Number((bmr * multiplier).toFixed(2));
}
/**
 * Calculates daily calorie target based on user's goal.
 */
function calculateCalorieTarget(tdee, goal) {
    const normalizedGoal = goal.toUpperCase();
    switch (normalizedGoal) {
        case "LOSE_WEIGHT":
            return Number((tdee - 500).toFixed(2));
        case "GAIN_WEIGHT":
            return Number((tdee + 300).toFixed(2));
        case "BUILD_MUSCLE":
            return Number((tdee + 250).toFixed(2));
        case "MAINTAIN":
        default:
            return Number(tdee.toFixed(2));
    }
}
/**
 * Calculates protein, carbs, fat, and water targets from body weight and calories.
 */
function calculateMacros(weightKg, calorieTarget) {
    const protein = Number((weightKg * 2.0).toFixed(2));
    const carbs = Number(((calorieTarget * 0.5) / 4).toFixed(2));
    const fat = Number(((calorieTarget * 0.25) / 9).toFixed(2));
    const water = Math.round(weightKg * 35);
    return { protein, carbs, fat, water };
}
/**
 * Generates a personalized plan summary from user profile inputs.
 */
function generatePlanSummary(userData) {
    const bmi = calculateBMI(userData.weightKg, userData.heightCm);
    const bmr = Number(calculateBMR(userData.weightKg, userData.heightCm, userData.age, userData.gender).toFixed(2));
    const tdee = calculateTDEE(bmr, userData.activityLevel);
    const calorieTarget = calculateCalorieTarget(tdee, userData.goal);
    const macros = calculateMacros(userData.weightKg, calorieTarget);
    const goalToPlanType = {
        LOSE_WEIGHT: "Weight Loss Plan",
        GAIN_WEIGHT: "Weight Gain Plan",
        BUILD_MUSCLE: "Muscle Building Plan",
        MAINTAIN: "Maintenance Plan",
    };
    return {
        bmi,
        bmr,
        tdee,
        calorieTarget,
        macros,
        planType: goalToPlanType[userData.goal],
    };
}
