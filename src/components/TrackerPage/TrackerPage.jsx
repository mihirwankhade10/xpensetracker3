import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import TrackerHeader from "./TrackerHeader";
import InsightsTable from "./InsightsTable";
import NewExpenseForm from "./NewExpenseForm";
import FilterPills from "./FilterPills";
import ExpensesTable from "./ExpensesTable";

function TrackerPage() {
  const { name, budget } = useSelector((state) => state.tracker);
  const [selectedCategory, setSelectedCategory] = useState("all");

  if (!name || !budget || budget <= 0) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="tracker-page">
      <div className="tracker-container">
        <TrackerHeader />

        <InsightsTable />

        <div className="tracker-workspace-grid">
          <NewExpenseForm />

          <section
            className="card section-card expenses-section"
            aria-labelledby="expenses-heading"
          >
            <div className="section-header expenses-header">
              <h2 id="expenses-heading" className="section-title">
                Expenses
              </h2>
              <FilterPills
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />
            </div>

            <ExpensesTable selectedCategory={selectedCategory} />
          </section>
        </div>
      </div>
    </main>
  );
}

export default TrackerPage;
