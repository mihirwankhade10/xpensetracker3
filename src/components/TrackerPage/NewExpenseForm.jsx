import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addExpense,
  CATEGORY_CONFIG,
  CATEGORY_LABELS,
} from "../../features/tracker/trackerSlice";

let expenseIdCounter = 0;

function generateExpenseId() {
  expenseIdCounter = (expenseIdCounter + 1) % 1000;
  return Date.now() * 1000 + expenseIdCounter;
}

function NewExpenseForm() {
  const dispatch = useDispatch();
  const { budget, categories, expenses } = useSelector(
    (state) => state.tracker
  );

  const [expenseName, setExpenseName] = useState("");
  const [category, setCategory] = useState("food");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [error, setError] = useState("");

  const handleAddExpense = (e) => {
    e.preventDefault();

    const trimmedName = expenseName.trim();
    const numAmount = Number(expenseAmount);

    if (!trimmedName) {
      setError("Please enter an expense name.");
      return;
    }

    if (!category || !CATEGORY_LABELS[category]) {
      setError("Please select an expense category.");
      return;
    }

    if (expenseAmount === "" || Number.isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter an expense amount greater than 0.");
      return;
    }

    const categorySpent = expenses
      .filter((exp) => exp.category === category)
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    const totalSpent = expenses.reduce(
      (sum, exp) => sum + Number(exp.amount),
      0
    );

    const categoryAllocated = Number(categories[category] ?? 0);
    const exceedsCategory =
      Number((categorySpent + numAmount).toFixed(2)) >
      Number(categoryAllocated.toFixed(2));
    const exceedsTotal =
      Number((totalSpent + numAmount).toFixed(2)) >
      Number(Number(budget).toFixed(2));

    if (exceedsCategory || exceedsTotal) {
      const confirmed = window.confirm(
        "This expense exceeds your budget. Do you want to add it anyway?"
      );
      if (!confirmed) {
        return;
      }
    }

    dispatch(
      addExpense({
        id: generateExpenseId(),
        name: trimmedName,
        category,
        amount: numAmount,
      })
    );

    setExpenseName("");
    setCategory("food");
    setExpenseAmount("");
    setError("");
  };

  return (
    <section className="card section-card">
      <div className="title" id=".title">
        <span id="title">New Expense Form</span>
      </div>

      <form
        id="expense-form1"
        className="expense-form"
        onSubmit={handleAddExpense}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="expense-name">Expense Name</label>
          <input
            id="expense-name"
            name="expense-name"
            type="text"
            placeholder="e.g. Groceries"
            value={expenseName}
            onChange={(e) => setExpenseName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="category-select">Expense Category</label>
          <select
            id="category-select"
            name="category-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORY_CONFIG.map(({ key, label }) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="expense-amount">Expense Amount</label>
          <input
            id="expense-amount"
            name="expense-amount"
            type="number"
            min="0.01"
            step="any"
            placeholder="e.g. 250"
            value={expenseAmount}
            onChange={(e) => setExpenseAmount(e.target.value)}
          />
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary">
          Add Expense
        </button>
      </form>
    </section>
  );
}

export default NewExpenseForm;
