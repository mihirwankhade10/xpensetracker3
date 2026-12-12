import React, { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { resetTracker, setBudgetInfo } from "../../features/tracker/trackerSlice";
import BudgetForm from "./BudgetForm";

function TrackerHeader() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { name, budget, categories, expenses } = useSelector(
    (state) => state.tracker
  );

  // "closed" | "menu" | "update"
  const [modalMode, setModalMode] = useState("closed");

  const totalSpent = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const remainingBudget = Number((Number(budget) - totalSpent).toFixed(2));

  const currentBudgetValues = useMemo(
    () => ({
      name,
      budget,
      food: categories.food,
      travel: categories.travel,
      entertainment: categories.entertainment,
    }),
    [name, budget, categories.food, categories.travel, categories.entertainment]
  );

  const handleOpenMenu = () => {
    setModalMode("menu");
  };

  const handleClose = () => {
    setModalMode("closed");
  };

  const handleUpdateBudget = (updatedInfo) => {
    dispatch(setBudgetInfo(updatedInfo));
    setModalMode("closed");
  };

  const handleStartNew = () => {
    dispatch(resetTracker());
    setModalMode("closed");
    navigate("/");
  };

  return (
    <>
      <header className="tracker-header">
        <div className="tracker-header-main">
          <div>
            <h1 className="tracker-title">{name}&apos;s Expense Tracker</h1>
            <p className="tracker-subtitle">
              Monthly budget overview and transaction log
            </p>
          </div>
          <button
            id="new-update"
            type="button"
            className="btn btn-primary"
            onClick={handleOpenMenu}
          >
            New/Update Tracker
          </button>
        </div>

        <div className="summary-strip" aria-label="Budget summary">
          <div className="summary-card">
            <span className="summary-label">Total Monthly Budget</span>
            <span className="summary-value">{Number(budget.toFixed(2))}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Total Spent</span>
            <span className="summary-value">
              {Number(totalSpent.toFixed(2))}
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Remaining Balance</span>
            <span
              className={`summary-value ${
                remainingBudget < 0 ? "text-danger" : "text-success"
              }`}
            >
              {remainingBudget}
            </span>
          </div>
        </div>
      </header>

      {modalMode !== "closed" && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={
            modalMode === "update" ? "Update Budget" : "New or Update Tracker"
          }
        >
          <div className="modal-card">
            {modalMode === "menu" ? (
              <div className="tracker-menu">
                <h2 className="modal-title">Tracker Options</h2>
                <p className="modal-description">
                  Update your budget while keeping current expenses, or start a
                  fresh tracker.
                </p>
                <div className="menu-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setModalMode("update")}
                  >
                    Update Budget
                  </button>
                  <button
                    id="clear"
                    type="button"
                    className="btn btn-danger"
                    onClick={handleStartNew}
                  >
                    Start new tracker
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleClose}
                  >
                    Go Back
                  </button>
                </div>
              </div>
            ) : (
              <div className="update-budget-panel">
                <h2 className="modal-title">Update Budget</h2>
                <BudgetForm
                  initialValues={currentBudgetValues}
                  submitLabel="Update Budget"
                  onValidSubmit={handleUpdateBudget}
                  onCancel={() => setModalMode("closed")}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default TrackerHeader;
