const STORAGE_KEY = "moneymate-transactions";

const form = document.querySelector("#transactionForm");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const listElement = document.querySelector("#transactionList");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const filterType = document.querySelector("#filterType");
const formMessage = document.querySelector("#formMessage");

let transactions = loadTransactions();
let editingId = null;

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2
  }).format(value);
}

function updateSummary() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);
  const expense = transactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  document.querySelector("#totalIncome").textContent = formatMoney(income);
  document.querySelector("#totalExpense").textContent = formatMoney(expense);
  document.querySelector("#balance").textContent = formatMoney(income - expense);
}

function renderTransactions() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedType = filterType.value;

  const visibleItems = transactions
    .filter(item => selectedType === "all" || item.type === selectedType)
    .filter(item => `${item.description} ${item.category}`.toLowerCase().includes(searchTerm))
    .sort((a, b) => b.date.localeCompare(a.date));

  listElement.innerHTML = visibleItems.map(item => `
    <tr>
      <td>${escapeHTML(item.description)}</td>
      <td>${escapeHTML(item.category)}</td>
      <td>${formatDate(item.date)}</td>
      <td class="amount-${item.type}">${item.type === "income" ? "+" : "−"}${formatMoney(item.amount)}</td>
      <td>
        <button class="action-btn" type="button" data-action="edit" data-id="${item.id}" aria-label="Edit ${escapeHTML(item.description)}">Edit</button>
        <button class="action-btn delete" type="button" data-action="delete" data-id="${item.id}" aria-label="Delete ${escapeHTML(item.description)}">Delete</button>
      </td>
    </tr>
  `).join("");

  emptyState.classList.toggle("hidden", visibleItems.length > 0);
  if (transactions.length > 0 && visibleItems.length === 0) {
    emptyState.querySelector("h3").textContent = "No matching transactions";
    emptyState.querySelector("p").textContent = "Try changing your search or filter.";
  } else {
    emptyState.querySelector("h3").textContent = "No transactions yet";
    emptyState.querySelector("p").textContent = "Add your first income or expense using the form.";
  }
  document.querySelector("#listCount").textContent =
    `${visibleItems.length} transaction${visibleItems.length === 1 ? "" : "s"} shown`;
  updateSummary();
  renderCategorySummary();
}

function renderCategorySummary() {
  const container = document.querySelector("#categorySummary");
  const expenses = transactions.filter(item => item.type === "expense");
  const totals = expenses.reduce((result, item) => {
    result[item.category] = (result[item.category] || 0) + item.amount;
    return result;
  }, {});
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const maximum = Math.max(...entries.map(([, amount]) => amount), 1);

  if (!entries.length) {
    container.innerHTML = '<p class="muted">Your category summary will appear here after you add expense transactions.</p>';
    return;
  }

  container.innerHTML = entries.map(([category, amount]) => `
    <div class="category-item">
      <strong>${escapeHTML(category)}</strong>
      <span>${formatMoney(amount)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(amount / maximum) * 100}%"></div></div>
    </div>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
}

function clearErrors() {
  ["descriptionError", "amountError", "dateError"].forEach(id => {
    document.getElementById(id).textContent = "";
  });
}

function validateForm() {
  clearErrors();
  let valid = true;

  if (!descriptionInput.value.trim()) {
    document.querySelector("#descriptionError").textContent = "Please enter a description.";
    valid = false;
  }
  const amount = Number(amountInput.value);
  if (!amountInput.value || !Number.isFinite(amount) || amount <= 0) {
    document.querySelector("#amountError").textContent = "Amount must be a positive number.";
    valid = false;
  }
  if (!dateInput.value) {
    document.querySelector("#dateError").textContent = "Please select a date.";
    valid = false;
  }
  return valid;
}

function resetForm() {
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  editingId = null;
  document.querySelector("#formTitle").textContent = "New transaction";
  document.querySelector("#submitButton").textContent = "＋ Add transaction";
  document.querySelector("#cancelEdit").classList.add("hidden");
  clearErrors();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  formMessage.textContent = "";
  if (!validateForm()) return;

  const transaction = {
    id: editingId || (window.crypto?.randomUUID ? crypto.randomUUID() : String(Date.now())),
    description: descriptionInput.value.trim(),
    amount: Number(Number(amountInput.value).toFixed(2)),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  if (editingId) {
    transactions = transactions.map(item => item.id === editingId ? transaction : item);
    formMessage.textContent = "Transaction updated successfully.";
  } else {
    transactions.push(transaction);
    formMessage.textContent = "Transaction added successfully.";
  }

  saveTransactions();
  resetForm();
  renderTransactions();
});

listElement.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;

  if (action === "delete") {
    const transaction = transactions.find(item => item.id === id);
    if (!transaction) return;
    if (!window.confirm(`Delete "${transaction.description}"?`)) return;
    transactions = transactions.filter(item => item.id !== id);
    if (editingId === id) resetForm();
    saveTransactions();
    renderTransactions();
    formMessage.textContent = "Transaction deleted.";
  }

  if (action === "edit") {
    const transaction = transactions.find(item => item.id === id);
    if (!transaction) return;
    editingId = id;
    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;
    document.querySelector("#formTitle").textContent = "Edit transaction";
    document.querySelector("#submitButton").textContent = "Save changes";
    document.querySelector("#cancelEdit").classList.remove("hidden");
    formMessage.textContent = "";
    document.querySelector("#description").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

document.querySelector("#cancelEdit").addEventListener("click", resetForm);
searchInput.addEventListener("input", renderTransactions);
filterType.addEventListener("change", renderTransactions);

document.querySelector("#exportButton").addEventListener("click", () => {
  if (!transactions.length) {
    alert("There are no transactions to export yet.");
    return;
  }
  const headings = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map(item => [
    item.description, item.amount, item.type, item.category, item.date
  ]);
  const csv = [headings, ...rows]
    .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "moneymate-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
});

document.querySelector("#themeToggle").addEventListener("click", event => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("moneymate-theme", isDark ? "dark" : "light");
  event.currentTarget.textContent = isDark ? "☀️ Light mode" : "🌙 Dark mode";
});

function initialise() {
  dateInput.value = new Date().toISOString().slice(0, 10);
  document.querySelector("#todayDate").textContent =
    new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" });

  if (localStorage.getItem("moneymate-theme") === "dark") {
    document.body.classList.add("dark");
    document.querySelector("#themeToggle").textContent = "☀️ Light mode";
  }
  renderTransactions();
}

initialise();
