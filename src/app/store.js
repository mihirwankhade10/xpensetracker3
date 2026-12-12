import { configureStore } from "@reduxjs/toolkit";
import trackerReducer from "../features/tracker/trackerSlice";

export const store = configureStore({
  reducer: {
    tracker: trackerReducer,
  },
});

// Expose the store so tests can inspect the state with window.store.getState()
window.store = store;

export default store;
