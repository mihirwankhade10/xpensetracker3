import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CATEGORY_LABELS,
  deleteExpense,
} from "../../features/tracker/trackerSlice";

function ExpensesTable({ selectedCategory }) {
  const dispatch = useDispatch();
  const expenses = useSelector((state) => state.tracker.expenses);

  const filteredExpenses =
    selectedCategory === "all"
      ? expenses
      : expenses.filter((exp) => exp.category === selectedCategory);

  return (
    <div className="table-responsive">
      <table className="data-table expenses-table">
        <thead>
          <tr>
            <th>Serial Number</th>
            <th>Transaction</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredExpenses.length === 0 ? (
            <tr>
              <td colSpan={5} className="empty-state-cell">
                {expenses.length === 0
                  ? "No expenses recorded yet. Add your first expense using the form."
                  : "No expenses found in this category."}
              </td>
            </tr>
          ) : (
            filteredExpenses.map((expense, index) => (
              <tr key={expense.id}>
                <td>{index + 1}</td>
                <td className="cell-transaction">{expense.name}</td>
                <td>{CATEGORY_LABELS[expense.category] || expense.category}</td>
                <td>{Number(Number(expense.amount).toFixed(2))}</td>
                <td>
                  <button
                    type="button"
                    className="btn-icon-delete"
                    aria-label="Delete"
                    title="Delete expense"
                    onClick={() => dispatch(deleteExpense(expense.id))}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ExpensesTable;
