import React from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setBudgetInfo } from "../../features/tracker/trackerSlice";
import BudgetForm from "../TrackerPage/BudgetForm";

function LandingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleBudgetSubmit = (budgetInfo) => {
    dispatch(setBudgetInfo(budgetInfo));
    navigate("/tracker");
  };

  return (
    <main className="landing-page">
      <div className="landing-card">
        <header className="landing-header">
          <h1 className="landing-title">XPense Tracker</h1>
          <p className="landing-subtitle">
            Plan your monthly budget across categories and track every expense.
          </p>
        </header>

        <BudgetForm
          submitLabel="Submit"
          onValidSubmit={handleBudgetSubmit}
        />
      </div>
    </main>
  );
}

export default LandingPage;
