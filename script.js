
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  const money = (amount) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(Number.isFinite(amount) ? amount : 0);

  const numberValue = (id) => {
    const value = Number($(id).value);
    return Number.isFinite(value) ? value : NaN;
  };

  const calculatorFields = [
    "homePrice",
    "downPayment",
    "interestRate",
    "loanTerm",
    "propertyTax",
    "homeInsurance",
    "hoaFees",
    "pmiCost"
  ];

  function monthlyPrincipalAndInterest(principal, annualRate, years) {
    if (principal <= 0) return 0;

    const monthlyRate = annualRate / 100 / 12;
    const payments = years * 12;

    if (monthlyRate === 0) {
      return principal / payments;
    }

    const factor = Math.pow(1 + monthlyRate, payments);

    return principal * (
      monthlyRate * factor
    ) / (factor - 1);
  }

  function showCalculatorError(message) {
    $("calculatorError").textContent = message;
  }

  function calculateMortgage() {
    const price = numberValue("homePrice");
    const down = numberValue("downPayment");
    const rate = numberValue("interestRate");
    const years = numberValue("loanTerm");
    const annualTax = numberValue("propertyTax");
    const annualInsurance = numberValue("homeInsurance");
    const hoa = numberValue("hoaFees");
    const pmi = numberValue("pmiCost");

    const values = [
      price, down, rate, years,
      annualTax, annualInsurance, hoa, pmi
    ];

    if (values.some((value) => !Number.isFinite(value))) {
      showCalculatorError("Please enter a valid number in every field.");
      return;
    }

    if (price <= 0) {
      showCalculatorError("Enter a home price greater than zero.");
      return;
    }

    if (down < 0 || down > price) {
      showCalculatorError("The down payment must be between $0 and the home price.");
      return;
    }

    if (rate < 0 || rate > 30) {
      showCalculatorError("Enter an interest rate between 0% and 30%.");
      return;
    }

    if (!Number.isInteger(years) || years < 1 || years > 50) {
      showCalculatorError("Enter a whole-number loan term from 1 to 50 years.");
      return;
    }

    if ([annualTax, annualInsurance, hoa, pmi].some((value) => value < 0)) {
      showCalculatorError("Taxes, insurance, HOA and PMI cannot be negative.");
      return;
    }

    const principal = price - down;
    const principalInterest = monthlyPrincipalAndInterest(
      principal,
      rate,
      years
    );

    const monthlyTax = annualTax / 12;
    const monthlyInsurance = annualInsurance / 12;

    const total =
      principalInterest +
      monthlyTax +
      monthlyInsurance +
      hoa +
      pmi;

    $("monthlyTotal").innerHTML =
      `${money(total)}<span>/mo</span>`;

    $("principalInterest").textContent = money(principalInterest);
    $("monthlyTax").textContent = money(monthlyTax);
    $("monthlyInsurance").textContent = money(monthlyInsurance);
    $("monthlyHoa").textContent = money(hoa);
    $("monthlyPmi").textContent = money(pmi);
    $("loanAmount").textContent = money(principal);
    $("downDisplay").textContent = money(down);

    showCalculatorError("");
  }

  $("calculateButton").addEventListener("click", calculateMortgage);

  calculatorFields.forEach((id) => {
    $(id).addEventListener("input", calculateMortgage);
    $(id).addEventListener("change", calculateMortgage);
  });

  $("resetCalculator").addEventListener("click", () => {
    $("homePrice").value = 400000;
    $("downPayment").value = 40000;
    $("interestRate").value = 6.5;
    $("loanTerm").value = 30;
    $("propertyTax").value = 6000;
    $("homeInsurance").value = 1800;
    $("hoaFees").value = 0;
    $("pmiCost").value = 0;

    calculateMortgage();
  });

  // Illustrative budget calculator.
  // This uses a visitor-selected percentage of gross income.
  // It is not a lender's debt-to-income calculation or approval.

  function calculateBudget() {
    const income = numberValue("monthlyIncome");
    const debt = numberValue("monthlyDebt");
    const ratio = numberValue("housingRatio");

    if (
      !Number.isFinite(income) ||
      !Number.isFinite(debt) ||
      !Number.isFinite(ratio) ||
      income < 0 ||
      debt < 0 ||
      ratio < 1 ||
      ratio > 60
    ) {
      $("budgetResult").textContent = "Check your entries";
      $("budgetExplanation").textContent =
        "Enter valid amounts and a percentage between 1 and 60.";
      return;
    }

    const estimatedBudget = Math.max(
      0,
      income * (ratio / 100) - debt
    );

    $("budgetResult").textContent = money(estimatedBudget);

    $("budgetExplanation").textContent =
      `${ratio}% of gross monthly income (${money(income * ratio / 100)}) ` +
      `minus ${money(debt)} in monthly debt payments. ` +
      "This is only a planning illustration, not a qualification result.";
  }

  $("budgetButton").addEventListener("click", calculateBudget);

  ["monthlyIncome", "monthlyDebt", "housingRatio"].forEach((id) => {
    $(id).addEventListener("input", calculateBudget);
  });

  // Home preparation checklist.

  const checklistItems = [
    ...document.querySelectorAll(".check-item input")
  ];

  function updateChecklist() {
    const completed = checklistItems.filter((item) => item.checked).length;
    const total = checklistItems.length;
    const percentage = total ? (completed / total) * 100 : 0;

    $("checkProgress").textContent =
      `${completed} of ${total} complete`;

    $("progressBar").style.width = `${percentage}%`;
  }

  checklistItems.forEach((item) => {
    item.addEventListener("change", updateChecklist);
  });

  // Mobile navigation.

  const menuToggle = $("menuToggle");
  const mainNav = $("mainNav");

  function closeMenu() {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  // Current footer year.

  $("currentYear").textContent = new Date().getFullYear();

  // Initial calculations.

  calculateMortgage();
  calculateBudget();
  updateChecklist();
});
