
// Get HTML Elements
const form = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expense");
const balanceDisplay = document.getElementById("total-balance");

const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("filter");
const emptyMessage = document.getElementById("empty-message");
const errorMessage = document.getElementById("error-message");

// Currency Formatter
const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2
});

// Get today's date in local time
const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

dateInput.value = getToday();

// Load saved transactions
const loadTransactions = () => {
    try {
        const savedData = localStorage.getItem("transactions");

        if (!savedData) {
            return [];
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            return [];
        }

        return parsedData.filter((item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.description === "string" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type) &&
            typeof item.category === "string" &&
            typeof item.date === "string"
        );

    } catch (error) {
        console.error("Unable to load saved transactions:", error);
        return [];
    }
};

let transactions = loadTransactions();

// Save transactions
const saveTransactions = () => {
    try {
        localStorage.setItem(
            "transactions",
            JSON.stringify(transactions)
        );
    } catch (error) {
        console.error("Unable to save transactions:", error);
        errorMessage.textContent =
            "Unable to save data. Please check your browser storage.";
    }
};

// Display Summary
const updateSummary = () => {

    const { income, expense } = transactions.reduce(
        (totals, transaction) => {

            if (transaction.type === "income") {
                totals.income += transaction.amount;
            } else {
                totals.expense += transaction.amount;
            }

            return totals;

        },
        { income: 0, expense: 0 }
    );

    const balance = income - expense;

    incomeDisplay.textContent = currencyFormatter.format(income);
    expenseDisplay.textContent = currencyFormatter.format(expense);
    balanceDisplay.textContent = currencyFormatter.format(balance);
};

// Display Transaction History
const displayTransactions = () => {

    transactionList.innerHTML = "";

    const selectedFilter = filterInput.value;

    const filteredTransactions = transactions.filter(
        ({ type }) =>
            selectedFilter === "all" || type === selectedFilter
    );

    // Empty State
    if (filteredTransactions.length === 0) {

        emptyMessage.hidden = false;

        emptyMessage.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";

        return;

    }

    emptyMessage.hidden = true;

    filteredTransactions.forEach((transaction) => {

        const {
            id,
            description,
            amount,
            type,
            category,
            date
        } = transaction;

        const listItem = document.createElement("li");
        listItem.className = `transaction-item ${type}`;

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h3");
        title.textContent = description;

        const information = document.createElement("p");
        information.textContent = `${category} | ${date}`;

        const amountText = document.createElement("span");
        amountText.className = "transaction-amount";

        const sign = type === "income" ? "+" : "-";

        amountText.textContent =
            `${sign} ${currencyFormatter.format(amount)}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.setAttribute(
            "aria-label",
            `Delete transaction: ${description}`
        );

        deleteButton.addEventListener("click", () => {
            deleteTransaction(id);
        });

        details.appendChild(title);
        details.appendChild(information);

        listItem.appendChild(details);
        listItem.appendChild(amountText);
        listItem.appendChild(deleteButton);

        transactionList.appendChild(listItem);

    });
};

// Update Entire Application
const updateDisplay = () => {
    updateSummary();
    displayTransactions();
    saveTransactions();
};

// Add Transaction
form.addEventListener("submit", (event) => {

    event.preventDefault();

    errorMessage.textContent = "";

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Input Validation
    if (
        description === "" ||
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !date ||
        !["income", "expense"].includes(type)
    ) {

        errorMessage.textContent =
            "Please enter a valid description, positive amount, category and date.";

        return;
    }

    // Create Transaction Object
    const transaction = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        description,
        amount,
        type,
        category,
        date
    };

    // Add to Array
    transactions.push(transaction);

    // Reset Form
    form.reset();
    dateInput.value = getToday();

    // Update Display
    updateDisplay();

});

// Delete Transaction
const deleteTransaction = (id) => {

    transactions = transactions.filter(
        (transaction) => transaction.id !== id
    );

    updateDisplay();

};

// Filter Transactions
filterInput.addEventListener("change", () => {
    displayTransactions();
});

// Initial Display
updateDisplay();
