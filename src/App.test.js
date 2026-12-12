import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";
import { store } from "./app/store";
import { resetTracker } from "./features/tracker/trackerSlice";

describe("XPense Tracker Application", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    store.dispatch(resetTracker());
    jest.restoreAllMocks();
  });

  test("exposes Redux store on window.store", () => {
    render(<App />);
    expect(window.store).toBeDefined();
    expect(window.store.getState().tracker).toEqual({
      name: "",
      budget: 0,
      categories: { food: 0, travel: 0, entertainment: 0, other: 0 },
      expenses: [],
    });
  });

  test("redirects /tracker to / when no budget is set", () => {
    window.history.pushState({}, "", "/tracker");
    render(<App />);
    expect(document.querySelector('form[name="landing-page-form"]')).toBeInTheDocument();
  });

  test("validates landing form fields and exact over-budget message", () => {
    const alertSpy = jest.spyOn(window, "alert").mockImplementation(() => {});
    render(<App />);

    const form = document.querySelector('form[name="landing-page-form"]');
    expect(form).toBeInTheDocument();

    // Empty submit stays on landing page
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      /fill in all required fields/i
    );
    expect(window.location.pathname).toBe("/");

    // Total budget <= 0
    fireEvent.change(document.getElementById("name"), { target: { value: "Alice" } });
    fireEvent.change(document.getElementById("budget"), { target: { value: "0" } });
    fireEvent.change(document.getElementById("food"), { target: { value: "0" } });
    fireEvent.change(document.getElementById("travel"), { target: { value: "0" } });
    fireEvent.change(document.getElementById("entertainment"), {
      target: { value: "0" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/greater than 0/i);

    // Negative category
    fireEvent.change(document.getElementById("budget"), { target: { value: "1000" } });
    fireEvent.change(document.getElementById("food"), { target: { value: "-50" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/negative/i);

    // Category sum exceeds monthly budget
    fireEvent.change(document.getElementById("food"), { target: { value: "600" } });
    fireEvent.change(document.getElementById("travel"), { target: { value: "300" } });
    fireEvent.change(document.getElementById("entertainment"), {
      target: { value: "200" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(alertSpy).toHaveBeenCalledWith(
      "Total Categorical budget should not exceed monthly budget"
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Total Categorical budget should not exceed monthly budget"
    );
    expect(window.location.pathname).toBe("/");
  });

  test("submits valid budget, navigates to /tracker, manages expenses, filters, updates budget, and resets", () => {
    const confirmSpy = jest.spyOn(window, "confirm");
    render(<App />);

    // Submit valid landing form with remainder for Other = 200
    fireEvent.change(document.getElementById("name"), { target: { value: "Mihir" } });
    fireEvent.change(document.getElementById("budget"), { target: { value: "1000" } });
    fireEvent.change(document.getElementById("food"), { target: { value: "400" } });
    fireEvent.change(document.getElementById("travel"), { target: { value: "250" } });
    fireEvent.change(document.getElementById("entertainment"), {
      target: { value: "150" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(window.location.pathname).toBe("/tracker");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Mihir's Expense Tracker"
    );
    expect(window.store.getState().tracker).toEqual({
      name: "Mihir",
      budget: 1000,
      categories: { food: 400, travel: 250, entertainment: 150, other: 200 },
      expenses: [],
    });

    // Verify exact New Expense Form markup IDs and labels
    const titleDiv = document.getElementById(".title");
    expect(titleDiv).toHaveClass("title");
    expect(document.getElementById("title")).toHaveTextContent("New Expense Form");
    expect(document.getElementById("expense-form1")).toBeInTheDocument();
    expect(screen.getByLabelText("Expense Name")).toHaveAttribute(
      "id",
      "expense-name"
    );
    expect(screen.getByLabelText("Expense Category")).toHaveAttribute(
      "id",
      "category-select"
    );
    expect(screen.getByLabelText("Expense Amount")).toHaveAttribute(
      "id",
      "expense-amount"
    );

    // Add a within-budget food expense
    fireEvent.change(document.getElementById("expense-name"), {
      target: { value: "Lunch" },
    });
    fireEvent.change(document.getElementById("category-select"), {
      target: { value: "food" },
    });
    fireEvent.change(document.getElementById("expense-amount"), {
      target: { value: "150" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Expense" }));

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(window.store.getState().tracker.expenses).toHaveLength(1);
    expect(document.getElementById("expense-name")).toHaveValue("");

    // Over-budget expense: Cancel does not add
    confirmSpy.mockReturnValueOnce(false);
    fireEvent.change(document.getElementById("expense-name"), {
      target: { value: "Flight" },
    });
    fireEvent.change(document.getElementById("category-select"), {
      target: { value: "travel" },
    });
    fireEvent.change(document.getElementById("expense-amount"), {
      target: { value: "300" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Expense" }));

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(window.store.getState().tracker.expenses).toHaveLength(1);

    // Over-budget expense: OK adds and marks Travel Over budget
    confirmSpy.mockReturnValueOnce(true);
    fireEvent.click(screen.getByRole("button", { name: "Add Expense" }));
    expect(confirmSpy).toHaveBeenCalledTimes(2);
    expect(window.store.getState().tracker.expenses).toHaveLength(2);

    const insightsTable = document.querySelector(".insights-table");
    const travelRow = within(insightsTable).getByText("Travel").closest("tr");
    expect(travelRow).toHaveTextContent("Over budget");
    expect(travelRow).toHaveTextContent("-50");

    // Filter pills filter Expenses table only
    const expensesTable = document.querySelector(".expenses-table");
    expect(within(expensesTable).getByText("Lunch")).toBeInTheDocument();
    expect(within(expensesTable).getByText("Flight")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Food" }));
    expect(within(expensesTable).getByText("Lunch")).toBeInTheDocument();
    expect(within(expensesTable).queryByText("Flight")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(within(expensesTable).getByText("Flight")).toBeInTheDocument();

    // Update Budget keeps existing expenses
    fireEvent.click(document.getElementById("new-update"));
    fireEvent.click(screen.getByRole("button", { name: "Update Budget" }));
    fireEvent.change(document.getElementById("budget"), { target: { value: "1200" } });
    fireEvent.change(document.getElementById("travel"), { target: { value: "400" } });
    fireEvent.click(screen.getByRole("button", { name: "Update Budget" }));

    expect(window.store.getState().tracker.budget).toBe(1200);
    expect(window.store.getState().tracker.expenses).toHaveLength(2);
    const updatedTravelRow = within(insightsTable).getByText("Travel").closest("tr");
    expect(updatedTravelRow).toHaveTextContent("Within budget");

    // Delete an expense
    const deleteButtons = within(expensesTable).getAllByRole("button", {
      name: "Delete",
    });
    fireEvent.click(deleteButtons[0]);
    expect(window.store.getState().tracker.expenses).toHaveLength(1);

    // Start new tracker resets store and returns to /
    fireEvent.click(document.getElementById("new-update"));
    fireEvent.click(document.getElementById("clear"));
    expect(window.location.pathname).toBe("/");
    expect(window.store.getState().tracker.budget).toBe(0);
    expect(window.store.getState().tracker.expenses).toHaveLength(0);
  });
});
