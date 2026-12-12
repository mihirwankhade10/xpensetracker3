import React from "react";
import { CATEGORY_CONFIG } from "../../features/tracker/trackerSlice";

const FILTER_OPTIONS = [
  { key: "all", label: "All" },
  ...CATEGORY_CONFIG,
];

function FilterPills({ selectedCategory, onSelectCategory }) {
  return (
    <div className="filter-pills" role="group" aria-label="Filter expenses by category">
      {FILTER_OPTIONS.map(({ key, label }) => {
        const isActive = selectedCategory === key;
        return (
          <button
            key={key}
            type="button"
            className={`filter-pill ${isActive ? "active" : ""}`}
            aria-pressed={isActive}
            onClick={() => onSelectCategory(key)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default FilterPills;
