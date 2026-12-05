// Travel with Flow — interactive MVP
// IMPORTANT: Replace the placeholder with your WhatsApp number in international format.
// Example Ecuador: 5939XXXXXXXX (country code + number, no +, spaces or dashes).
const WHATSAPP_NUMBER = "REPLACE_WITH_YOUR_WHATSAPP_NUMBER";

const packages = {
  beach: { name: "Beach Escape", price: 290 },
  mountain: { name: "Mountain Escape", price: 260 },
  city: { name: "City Break", price: 310 },
  allInclusive: { name: "All-Inclusive Escape", price: 450 }
};

const extras = {
  luggage: { name: "Extra luggage", price: 45, type: "booking" },
  insurance: { name: "Travel insurance", price: 25, type: "person" },
  transfer: { name: "Airport transfer", price: 35, type: "booking" },
  tour: { name: "Guided tour", price: 50, type: "person" }
};

const state = {
  selectedPackage: "beach",
  travelers: 2,
  selectedExtras: new Set()
};

const money = value => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD"
}).format(value);

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function calculateTotals() {
  const chosenPackage = packages[state.selectedPackage];
  const packageSubtotal = chosenPackage.price * state.travelers;
  let extrasSubtotal = 0;
  const selectedLines = [];

  state.selectedExtras.forEach(key => {
    const extra = extras[key];
    const quantity = extra.type === "person" ? state.travelers : 1;
    const lineTotal = extra.price * quantity;
    extrasSubtotal += lineTotal;
    selectedLines.push({ name: extra.name, quantity, unitPrice: extra.price, lineTotal, type: extra.type });
  });

  return {
    packageSubtotal,
    extrasSubtotal,
    total: packageSubtotal + extrasSubtotal,
    selectedLines
  };
}

function render() {
  const chosenPackage = packages[state.selectedPackage];
  const totals = calculateTotals();

  $$("#package-grid .package-card").forEach(card => {
    const selected = card.dataset.package === state.selectedPackage;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });

  $("#traveler-count").textContent = state.travelers;
  $("#summary-package-name").textContent = chosenPackage.name;
  $("#summary-package-price").textContent = `${money(chosenPackage.price)} × ${state.travelers}`;
  $("#package-subtotal").textContent = money(totals.packageSubtotal);
  $("#extras-subtotal").textContent = money(totals.extrasSubtotal);
  $("#estimated-total").textContent = money(totals.total);

  const extrasContainer = $("#summary-extras");
  extrasContainer.replaceChildren();

  if (!totals.selectedLines.length) {
    const empty = document.createElement("span");
    empty.textContent = "No extras selected yet";
    extrasContainer.append(empty);
  } else {
    totals.selectedLines.forEach(line => {
      const row = document.createElement("div");
      row.className = "summary-extra-line";
      const label = document.createElement("span");
      label.textContent = line.type === "person"
        ? `${line.name} (${line.quantity} × ${money(line.unitPrice)})`
        : line.name;
      const amount = document.createElement("strong");
      amount.textContent = money(line.lineTotal);
      row.append(label, amount);
      extrasContainer.append(row);
    });
  }
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 3200);
}

function buildWhatsAppMessage() {
  const chosenPackage = packages[state.selectedPackage];
  const totals = calculateTotals();
  const name = $("#customer-name").value.trim();
  const date = $("#departure-date").value || "Not specified";
  const city = $("#departure-city").value.trim() || "Not specified";
  const notes = $("#customer-notes").value.trim() || "None";

  const extrasText = totals.selectedLines.length
    ? totals.selectedLines.map(item => {
        const pricing = item.type === "person" ? `${item.quantity} × ${money(item.unitPrice)}/person` : "per booking";
        return `• ${item.name}: ${money(item.lineTotal)} (${pricing})`;
      }).join("\n")
    : "• No extras selected";

  return [
    "Hello Travel with Flow! I'd like a free, no-obligation quote for this trip:",
    "",
    `Name: ${name || "Not provided"}`,
    `Package: ${chosenPackage.name} (3 days / 2 nights)`,
    `Travelers: ${state.travelers}`,
    `Preferred departure date: ${date}`,
    `Departure city: ${city}`,
    "",
    "Selected extras:",
    extrasText,
    "",
    `Package subtotal: ${money(totals.packageSubtotal)}`,
    `Extras subtotal: ${money(totals.extrasSubtotal)}`,
    `ESTIMATED TOTAL: ${money(totals.total)} USD`,
    "",
    `Additional notes: ${notes}`,
    "",
    "I understand that prices, availability and inclusions must be confirmed by your team. Thank you!"
  ].join("\n");
}

function sendWhatsAppRequest() {
  if (!/^\d{8,15}$/.test(WHATSAPP_NUMBER) || WHATSAPP_NUMBER.includes("REPLACE")) {
    showToast("Please add your agency's WhatsApp number in app.js first.");
    return;
  }

  const customerName = $("#customer-name").value.trim();
  if (!customerName) {
    $("#customer-name").focus();
    showToast("Please enter your name so we can personalize your quote.");
    return;
  }

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage())}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function initialize() {
  $$("#package-grid .package-card").forEach(card => {
    card.addEventListener("click", () => {
      state.selectedPackage = card.dataset.package;
      render();
    });
  });

  $("#decrease-travelers").addEventListener("click", () => {
    state.travelers = Math.max(1, state.travelers - 1);
    render();
  });

  $("#increase-travelers").addEventListener("click", () => {
    state.travelers = Math.min(6, state.travelers + 1);
    render();
  });

  $$("[data-extra]").forEach(input => {
    input.addEventListener("change", () => {
      const key = input.dataset.extra;
      if (input.checked) state.selectedExtras.add(key);
      else state.selectedExtras.delete(key);
      render();
    });
  });

  $("#whatsapp-button").addEventListener("click", sendWhatsAppRequest);
  $("#current-year").textContent = new Date().getFullYear();

  const dateInput = $("#departure-date");
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().split("T")[0];
  dateInput.min = localToday;

  render();
}

document.addEventListener("DOMContentLoaded", initialize);
