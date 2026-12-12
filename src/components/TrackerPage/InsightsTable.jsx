import React from "react";
import { useSelector } from "react-redux";
import { CATEGORY_CONFIG } from "../../features/tracker/trackerSlice";

function formatNumber(value) {
  return Number(Number(value).toFixed(2));
}

function InsightsTable() {
  const { categories, expenses } = useSelector((state) => state.tracker);

  const spentByCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount);
    return acc;
  }, {});

  return (
    <section className="card section-card" aria-labelledby="insights-heading">
      <div className="section-header">
        <h2 id="insights-heading" className="section-title">
          Insights
        </h2>
      </div>
      <div className="table-responsive">
        <table className="data-table insights-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Limit status</th>
              <th>Allocated budget</th>
              <th>Current expense</th>
              <th>Final balance</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORY_CONFIG.map(({ key, label }) => {
              const allocated = formatNumber(categories[key] ?? 0);
              const currentExpense = formatNumber(spentByCategory[key] || 0);
              const finalBalance = formatNumber(allocated - currentExpense);
              const isWithinBudget = finalBalance >= 0;

              return (
                <tr key={key}>
                  <td className="cell-category">{label}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        isWithinBudget ? "status-within" : "status-over"
                      }`}
                    >
                      {isWithinBudget ? "Within budget" : "Over budget"}
                    </span>
                  </td>
                  <td>{allocated}</td>
                  <td>{currentExpense}</td>
                  <td
                    className={
                      isWithinBudget ? "text-success" : "text-danger"
                    }
                  >
                    {finalBalance}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default InsightsTable;
