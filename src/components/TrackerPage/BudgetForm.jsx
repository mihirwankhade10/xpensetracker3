import React, { useState, useEffect } from "react";

const OVER_BUDGET_MSG =
  "Total Categorical budget should not exceed monthly budget";

function toInputString(val) {
  if (val === undefined || val === null) return "";
  return String(val);
}

function BudgetForm({
  initialValues = null,
  submitLabel = "Submit",
  onValidSubmit,
  onCancel = null,
}) {
  const [name, setName] = useState(initialValues ? toInputString(initialValues.name) : "");
  const [budget, setBudget] = useState(
    initialValues ? toInputString(initialValues.budget) : ""
  );
  const [food, setFood] = useState(
    initialValues ? toInputString(initialValues.food) : ""
  );
  const [travel, setTravel] = useState(
    initialValues ? toInputString(initialValues.travel) : ""
  );
  const [entertainment, setEntertainment] = useState(
    initialValues ? toInputString(initialValues.entertainment) : ""
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialValues) {
      setName(toInputString(initialValues.name));
      setBudget(toInputString(initialValues.budget));
      setFood(toInputString(initialValues.food));
      setTravel(toInputString(initialValues.travel));
      setEntertainment(toInputString(initialValues.entertainment));
      setError("");
    }
  }, [initialValues]);

  const parsedBudget = Number(budget);
  const parsedFood = Number(food);
  const parsedTravel = Number(travel);
  const parsedEntertainment = Number(entertainment);
  const hasNumericValues =
    budget !== "" &&
    food !== "" &&
    travel !== "" &&
    entertainment !== "" &&
    !Number.isNaN(parsedBudget) &&
    !Number.isNaN(parsedFood) &&
    !Number.isNaN(parsedTravel) &&
    !Number.isNaN(parsedEntertainment);

  const otherPreview = hasNumericValues
    ? Number((parsedBudget - (parsedFood + parsedTravel + parsedEntertainment)).toFixed(2))
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (
      trimmedName === "" ||
      budget === "" ||
      food === "" ||
      travel === "" ||
      entertainment === ""
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number.isNaN(parsedBudget) || parsedBudget <= 0) {
      setError("Total monthly budget must be greater than 0.");
      return;
    }

    if (
      Number.isNaN(parsedFood) ||
      Number.isNaN(parsedTravel) ||
      Number.isNaN(parsedEntertainment) ||
      parsedFood < 0 ||
      parsedTravel < 0 ||
      parsedEntertainment < 0
    ) {
      setError("Category budgets cannot be negative.");
      return;
    }

    const categorySum = parsedFood + parsedTravel + parsedEntertainment;
    if (categorySum > parsedBudget) {
      window.alert(OVER_BUDGET_MSG);
      setError(OVER_BUDGET_MSG);
      return;
    }

    const other = Number((parsedBudget - categorySum).toFixed(2));
    setError("");

    onValidSubmit({
      name: trimmedName,
      budget: parsedBudget,
      categories: {
        food: parsedFood,
        travel: parsedTravel,
        entertainment: parsedEntertainment,
        other,
      },
    });
  };

  return (
    <form
      name="landing-page-form"
      className="budget-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="form-group">
        <label htmlFor="name">Enter your name</label>
        <input
          id="name"
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="budget">Enter your monthly budget</label>
        <input
          id="budget"
          type="number"
          min="1"
          placeholder="Enter total monthly budget"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        />
      </div>

      <div className="category-inputs-grid">
        <div className="form-group">
          <label htmlFor="food">Food</label>
          <input
            id="food"
            type="number"
            min="0"
            placeholder="Food budget"
            value={food}
            onChange={(e) => setFood(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="travel">Travel</label>
          <input
            id="travel"
            type="number"
            min="0"
            placeholder="Travel budget"
            value={travel}
            onChange={(e) => setTravel(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="entertainment">Entertainment</label>
          <input
            id="entertainment"
            type="number"
            min="0"
            placeholder="Entertainment budget"
            value={entertainment}
            onChange={(e) => setEntertainment(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="other-preview">Other (Auto-calculated)</label>
          <input
            id="other-preview"
            type="number"
            value={otherPreview}
            disabled
            readOnly
            aria-label="Other remaining budget"
          />
        </div>
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Go Back
          </button>
        )}
      </div>
    </form>
  );
}

export default BudgetForm;
