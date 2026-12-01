// Replace these illustrative sample values with approved business rates before publishing.
const SAMPLE_PRICING = {
  "Fence or gate": {
    type: "quantity",
    unit: "linear feet",
    step: "1",
    minimum: 1,
    maximum: 10000,
    rates: { low: 80, high: 160 }
  },
  Railing: {
    type: "quantity",
    unit: "linear feet",
    step: "1",
    minimum: 1,
    maximum: 10000,
    rates: { low: 100, high: 250 }
  },
  Repair: {
    type: "quantity",
    unit: "labor hours",
    step: "0.5",
    minimum: 0.5,
    maximum: 500,
    rates: { low: 75, high: 150 }
  },
  "Custom fabrication": {
    type: "size",
    rates: {
      Small: { low: 250, high: 750 },
      Medium: { low: 750, high: 2500 },
      Large: { low: 2500, high: 6000 }
    }
  },
  Other: {
    type: "size",
    rates: {
      Small: { low: 100, high: 500 },
      Medium: { low: 500, high: 2000 },
      Large: { low: 2000, high: 5000 }
    }
  }
};

const serviceSelect = document.getElementById("service");
const estimator = document.getElementById("quote-estimator");
const quantityGroup = document.getElementById("quote-estimator-quantity");
const quantityInput = document.getElementById("estimate-quantity");
const quantityLabel = document.getElementById("estimate-quantity-label");
const sizeGroup = document.getElementById("quote-estimator-size");
const sizeSelect = document.getElementById("estimate-size");
const estimateOutput = document.getElementById("quote-estimate");
const estimateValue = document.getElementById("quote-estimate-value");

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function showEstimate(rates, description) {
  const range = `${currency.format(rates.low)} to ${currency.format(rates.high)}`;
  estimateOutput.textContent = `Sample estimate: ${range}`;
  estimateValue.value = `${description}: ${range} (placeholder rates; not a quote)`;
}

function updateEstimator() {
  const pricing = SAMPLE_PRICING[serviceSelect.value];
  estimator.hidden = !pricing;
  quantityGroup.hidden = !pricing || pricing.type !== "quantity";
  sizeGroup.hidden = !pricing || pricing.type !== "size";
  estimateValue.value = "Not calculated";

  if (!pricing) {
    return;
  }

  if (pricing.type === "quantity") {
    quantityLabel.textContent = `Approximate ${pricing.unit}`;
    quantityInput.min = String(pricing.minimum);
    quantityInput.max = String(pricing.maximum);
    quantityInput.step = pricing.step;
    quantityInput.placeholder = pricing.unit === "labor hours" ? "For example: 2" : "For example: 40";

    const quantity = Number(quantityInput.value);
    if (!quantityInput.value || !Number.isFinite(quantity) || quantity < pricing.minimum || quantity > pricing.maximum) {
      estimateOutput.textContent = `Enter ${pricing.minimum} to ${pricing.maximum} ${pricing.unit} to see a sample estimate.`;
      return;
    }

    showEstimate(
      { low: quantity * pricing.rates.low, high: quantity * pricing.rates.high },
      `${serviceSelect.value}, ${quantity} ${pricing.unit}`
    );
    return;
  }

  const rates = pricing.rates[sizeSelect.value];
  if (!rates) {
    estimateOutput.textContent = "Choose a project size to see a sample estimate.";
    return;
  }

  showEstimate(rates, `${serviceSelect.value}, ${sizeSelect.value.toLowerCase()} project`);
}

serviceSelect.addEventListener("change", updateEstimator);
quantityInput.addEventListener("input", updateEstimator);
sizeSelect.addEventListener("change", updateEstimator);
