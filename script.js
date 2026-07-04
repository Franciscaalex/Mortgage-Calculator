const form = document.getElementById("mortgage-form");
const amountInput = document.getElementById("amount");
const termInput = document.getElementById("term");
const rateInput = document.getElementById("rate");
const typeInputs = form.querySelectorAll('input[name="mortgageType"]');

const resultsEmpty = document.getElementById("results-empty");
const resultsContent = document.getElementById("results-content");
const monthlyResult = document.getElementById("monthly-result");
const totalResult = document.getElementById("total-result");

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

const fieldAffixes = {
  amount: document.getElementById("amount-affix"),
  term: document.getElementById("term-affix"),
  rate: document.getElementById("rate-affix"),
};

function setError(input, errorId, message) {
  const errorEl = document.getElementById(errorId);
  const affix = fieldAffixes[input.id];
  if (message) {
    errorEl.textContent = message;
    errorEl.classList.remove("hidden");
    input.setAttribute("aria-invalid", "true");
    if (input.tagName === "INPUT" && input.type !== "radio") {
      input.parentElement.classList.add(
        "border-rose-500",
        "ring-2",
        "ring-rose-200",
      );
      input.parentElement.classList.remove("border-slate-200");
    }
    if (affix) {
      affix.classList.add("bg-rose-500", "text-white");
      affix.classList.remove("text-navy/60", "text-navy/50");
    }
  } else {
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
    input.removeAttribute("aria-invalid");
    if (input.tagName === "INPUT" && input.type !== "radio") {
      input.parentElement.classList.remove(
        "border-rose-500",
        "ring-2",
        "ring-rose-200",
      );
      input.parentElement.classList.add("border-slate-200");
    }
    if (affix) {
      affix.classList.remove("bg-rose-500", "text-white");
      affix.classList.add(
        input.id === "amount" ? "text-navy/60" : "text-navy/50",
      );
    }
  }
}

function validate() {
  let isValid = true;

  if (!amountInput.value) {
    setError(amountInput, "amount-error", "This field is required");
    isValid = false;
  } else if (Number(amountInput.value) <= 0) {
    setError(amountInput, "amount-error", "Enter an amount greater than £0");
    isValid = false;
  } else {
    setError(amountInput, "amount-error", "");
  }

  if (!termInput.value) {
    setError(termInput, "term-error", "This field is required");
    isValid = false;
  } else if (Number(termInput.value) <= 0) {
    setError(termInput, "term-error", "Enter a term greater than 0");
    isValid = false;
  } else {
    setError(termInput, "term-error", "");
  }

  if (rateInput.value === "") {
    setError(rateInput, "rate-error", "This field is required");
    isValid = false;
  } else if (Number(rateInput.value) < 0) {
    setError(rateInput, "rate-error", "Enter a valid interest rate");
    isValid = false;
  } else {
    setError(rateInput, "rate-error", "");
  }

  const typeChosen = Array.from(typeInputs).some((r) => r.checked);
  const typeError = document.getElementById("type-error");
  if (!typeChosen) {
    typeError.textContent = "This field is required";
    typeError.classList.remove("hidden");
    isValid = false;
  } else {
    typeError.textContent = "";
    typeError.classList.add("hidden");
  }

  return isValid;
}

function calculate() {
  const principal = Number(amountInput.value);
  const years = Number(termInput.value);
  const annualRate = Number(rateInput.value);
  const type = form.querySelector('input[name="mortgageType"]:checked').value;

  const monthlyRate = annualRate / 100 / 12;
  const numPayments = years * 12;

  let monthly;
  if (type === "interest-only") {
    monthly = principal * monthlyRate;
  } else if (monthlyRate === 0) {
    monthly = principal / numPayments;
  } else {
    monthly =
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);
  }

  const total =
    type === "interest-only"
      ? monthly * numPayments + principal
      : monthly * numPayments;

  monthlyResult.textContent = currency.format(monthly);
  totalResult.textContent = currency.format(total);

  resultsEmpty.classList.add("hidden");
  resultsContent.classList.remove("hidden");
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  if (validate()) {
    calculate();
  } else {
    resultsContent.classList.add("hidden");
    resultsEmpty.classList.remove("hidden");
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
  }
});

document.getElementById("clear-all").addEventListener("click", function () {
  form.reset();
  [amountInput, termInput, rateInput].forEach((input) => {
    input.parentElement.classList.remove(
      "border-rose-500",
      "ring-2",
      "ring-rose-200",
    );
    input.parentElement.classList.add("border-slate-200");
    input.removeAttribute("aria-invalid");
    const affix = fieldAffixes[input.id];
    if (affix) {
      affix.classList.remove("bg-rose-500", "text-white");
      affix.classList.add(
        input.id === "amount" ? "text-navy/60" : "text-navy/50",
      );
    }
  });
  ["amount-error", "term-error", "rate-error", "type-error"].forEach((id) => {
    const el = document.getElementById(id);
    el.textContent = "";
    el.classList.add("hidden");
  });
  resultsContent.classList.add("hidden");
  resultsEmpty.classList.remove("hidden");
  amountInput.focus();
});
