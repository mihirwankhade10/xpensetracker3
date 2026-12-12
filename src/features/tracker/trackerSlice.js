import { createSlice } from "@reduxjs/toolkit";

export const CATEGORY_CONFIG = [
  { key: "food", label: "Food" },
  { key: "travel", label: "Travel" },
  { key: "entertainment", label: "Entertainment" },
  { key: "other", label: "Other" },
];

export const CATEGORY_LABELS = CATEGORY_CONFIG.reduce((acc, item) => {
  acc[item.key] = item.label;
  return acc;
}, {});

const initialState = {
  name: "",
  budget: 0,
  categories: {
    food: 0,
    travel: 0,
    entertainment: 0,
    other: 0,
  },
  expenses: [],
};

const trackerSlice = createSlice({
  name: "tracker",
  initialState,
  reducers: {
    setBudgetInfo: (state, action) => {
      const { name, budget, categories } = action.payload;
      state.name = name;
      state.budget = Number(budget);
      state.categories = {
        food: Number(categories.food),
        travel: Number(categories.travel),
        entertainment: Number(categories.entertainment),
        other: Number(categories.other),
      };
    },
    resetTracker: () => initialState,
    addExpense: (state, action) => {
      const { id, name, category, amount } = action.payload;
      state.expenses.push({
        id: id ?? Date.now(),
        name,
        category,
        amount: Number(amount),
      });
    },
    deleteExpense: (state, action) => {
      const targetId =
        typeof action.payload === "object" && action.payload !== null
          ? action.payload.id
          : action.payload;
      state.expenses = state.expenses.filter((expense) => expense.id !== targetId);
    },
  },
});

export const { setBudgetInfo, resetTracker, addExpense, deleteExpense } =
  trackerSlice.actions;

export default trackerSlice.reducer;
