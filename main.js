"use strict"; 
// ^^^ Mandatory per feedback

//               EXPENSE TRACKER - MAIN LOGIC

// --- Global Variables & Initialization ---

// Load expenses from LocalStorage or initialize an empty array if none exist
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// Variable to track the index of the expense currently being edited.
// -1 indicates "Add Mode", any other number indicates the index in the array.
let editIndex = -1; 

// Variables to hold Chart instances (for Graphs page)
let pieChartInstance = null;
let barChartInstance = null;


// --- Home Page Functions (index.html) ---

/**
 * Loads the data for the Home page.
 * Called by <body onload="loadData()">
 */
function loadData() {
    showExpenses();
    // Set focus to the first field (Category) on load
    const categoryBox = document.getElementById("categoryBox");
    if (categoryBox) categoryBox.focus();
}

/**
 * Handles adding a new expense or updating an existing one.
 * Triggered by the form submission.
 * @param {Event} event - The form submission event
 */
function addExpense(event) {
    event.preventDefault(); // Prevent page reload

    // Retrieve values from the DOM
    const category = document.getElementById("categoryBox").value;
    const description = document.getElementById("descriptionBox").value;
    const price = Number(document.getElementById("priceBox").value);
    const date = document.getElementById("dateBox").value;

    // --- Validations ---

    // 1. If category is "Others", description is mandatory
    if (category === "Others" && description.trim() === "") {
        alert("Please enter a description for 'Others' category");
        return;
    }
    
    // 2. Date cannot be in the future
    if (new Date(date) > new Date()) {
        alert("Date cannot be in the future");
        return;
    }

    // 3. Price validation (Positive and max limit)
    if (price <= 0 || price > 100000) {
        alert("Price must be positive and under 100,000");
        return;
    }

    // --- Logic: Add vs Update ---

    if (editIndex === -1) {
        // Mode: Add New Expense
        const expense = {
            id: Date.now(), // Generate unique ID based on timestamp
            category: category,
            description: description,
            price: price,
            date: date
        };
        expenses.push(expense);
    } else {
        // Mode: Update Existing Expense
        expenses[editIndex].category = category;
        expenses[editIndex].description = description;
        expenses[editIndex].price = price;
        expenses[editIndex].date = date;
    }

    // Save changes
    saveData();
    
    // Proper Reset Sequence
    resetForm(); 
    showExpenses();
}

/**
 * Deletes an expense from the list.
 * @param {number} index - The index of the expense in the array
 */
function deleteExpense(index) {
    // Confirm dialog before deleting (as per feedback)
    if(confirm("Are you sure you want to delete this expense?")) {
        expenses.splice(index, 1); // Remove item
        saveData();                // Update LocalStorage
        showExpenses();            // Refresh UI
        resetForm();               // Ensure form is not stuck in edit mode of deleted item
    }
}

/**
 * Prepares the form for editing an existing expense.
 * Populates input fields with data from the selected expense.
 * @param {number} index - The index of the expense to edit
 */
function editExpense(index) {
    editIndex = index; // Set global index to current item
    const expense = expenses[index];
    
    // Populate form fields
    document.getElementById("categoryBox").value = expense.category;
    document.getElementById("descriptionBox").value = expense.description;
    document.getElementById("priceBox").value = expense.price;
    document.getElementById("dateBox").value = expense.date;

    // Change button text to indicate update mode
    const submitBtn = document.querySelector("#expenseForm button[type='submit']");
    if(submitBtn) submitBtn.innerText = "Update Expense";
    
    // Scroll to form and focus
    document.getElementById("categoryBox").focus();
}

/**
 * Resets the form and the editing state properly.
 * Clears inputs, resets editIndex, resets button text, and sets focus.
 */
function resetForm() {
    // 1. Reset logic
    editIndex = -1;
    document.getElementById("expenseForm").reset();

    // 2. Reset UI button
    const submitBtn = document.querySelector("#expenseForm button[type='submit']");
    if(submitBtn) submitBtn.innerText = "Add Expense";

    // 3. Set focus back to first element (UX improvement)
    document.getElementById("categoryBox").focus();
}

/**
 * Helper to format date from YYYY-MM-DD to DD/MM/YYYY for display.
 */
function formatDate(dateString) {
    if(!dateString) return "";
    const parts = dateString.split("-"); // [YYYY, MM, DD]
    if(parts.length !== 3) return dateString;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Renders the expenses table on the Home page.
 */
function showExpenses() {
    const tableBody = document.getElementById("expensesTableBody");
    if (!tableBody) return; // Guard clause

    tableBody.innerHTML = ""; 

    for (let i = 0; i < expenses.length; i++) {
        const expense = expenses[i];
        
        const rowHTML = `
            <tr>
                <td>${expense.category}</td>
                <td>${expense.description}</td>
                <td>${expense.price}</td>
                <td>${formatDate(expense.date)}</td> <td>
                    <button onclick="editExpense(${i})" class="action-btn edit-btn">Update</button>
                    <button onclick="deleteExpense(${i})" class="action-btn delete-btn">Delete</button>
                </td>
            </tr>
        `;
        
        tableBody.innerHTML += rowHTML;
    }
}

/**
 * Helper function to save the expenses array to LocalStorage.
 */
function saveData() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}


// --- Filters Page Functions (filters.html) ---

/**
 * Initializes the Filters page.
 */
function loadFilters() {
    populateYearSelect();
    applyFilters();
}

/**
 * Populates the "Year" dropdown based on available data.
 */
function populateYearSelect() {
    const yearSelect = document.getElementById("filterYearBox");
    if (!yearSelect) return;

    // Extract unique years
    const years = [...new Set(expenses.map(expense => expense.date.substring(0, 4)))];
    years.sort((a, b) => b - a);

    years.forEach(year => {
        const option = document.createElement("option");
        option.value = year;
        option.innerText = year;
        yearSelect.appendChild(option);
    });
}

/**
 * Filters the expenses based on user input.
 */
function applyFilters() {
    const selectedYear = document.getElementById("filterYearBox").value;
    const selectedMonth = document.getElementById("filterMonthBox").value;
    const selectedDate = document.getElementById("filterDateBox").value;
    const maxPrice = Number(document.getElementById("filterPriceBox").value);

    const filteredExpenses = expenses.filter(expense => {
        if (maxPrice > 0 && expense.price > maxPrice) return false;
        if (selectedDate && expense.date !== selectedDate) return false;
        if (selectedYear && !expense.date.startsWith(selectedYear)) return false;
        
        if (selectedMonth) {
            const expenseMonth = expense.date.split("-")[1];
            if (expenseMonth !== selectedMonth) return false;
        }

        return true;
    });

    showFilteredTable(filteredExpenses);
}

/**
 * Resets all filter inputs and reloads the full expense list.
 */
function resetFilters() {
    // Reset values of all filter inputs
    document.getElementById("filterYearBox").value = "";
    document.getElementById("filterMonthBox").value = "";
    document.getElementById("filterDateBox").value = "";
    document.getElementById("filterPriceBox").value = "";
    
    // Re-apply filters (which will now show all data)
    applyFilters();
}

/**
 * Renders the filtered results table.
 */
function showFilteredTable(data) {
    const tableBody = document.getElementById("filteredTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (data.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='4' style='text-align:center;'>No expenses found matching filters.</td></tr>";
        return;
    }

    for (let i = 0; i < data.length; i++) {
        const expense = data[i];
        const rowHTML = `
            <tr>
                <td>${expense.category}</td>
                <td>${expense.description}</td>
                <td>${expense.price}</td>
                <td>${formatDate(expense.date)}</td> </tr>
        `;
        tableBody.innerHTML += rowHTML;
    }
}


// --- Graphs & Reports Page Functions (graphs.html) ---

/**
 * Initializes the Graphs page.
 */
function loadGraphs() {
    const container = document.getElementById("chartsContainer");
    const exportContainer = document.getElementById("exportButtonsContainer");
    const msg = document.getElementById("noDataMessage");

    // Handling empty data state using CSS classes (No inline styles)
    if (expenses.length === 0) {
        if(container) container.classList.add("hidden");
        if(exportContainer) exportContainer.classList.add("hidden");
        if(msg) msg.classList.remove("hidden");
        return;
    }

    // If data exists, ensure everything is visible
    if(container) container.classList.remove("hidden");
    if(exportContainer) exportContainer.classList.remove("hidden");
    if(msg) msg.classList.add("hidden");

    renderPieChart();
    renderBarChart();
}

/**
 * Renders a Pie Chart showing expenses by Category.
 */
function renderPieChart() {
    const canvas = document.getElementById('pieChartBox');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Destroy previous chart if exists to avoid overlay bugs
    if (pieChartInstance) {
        pieChartInstance.destroy();
    }

    const categoryTotals = {};
    expenses.forEach(expense => {
        if (categoryTotals[expense.category]) {
            categoryTotals[expense.category] += expense.price;
        } else {
            categoryTotals[expense.category] = expense.price;
        }
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    pieChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                label: 'Expenses by Category',
                data: data,
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#E7E9ED'
                ],
                borderWidth: 1
            }]
        }
    });
}

/**
 * Renders a Bar Chart showing expenses by Month.
 */
function renderBarChart() {
    const canvas = document.getElementById('barChartBox');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (barChartInstance) {
        barChartInstance.destroy();
    }

    const monthTotals = {};
    expenses.forEach(expense => {
        const monthKey = expense.date.substring(0, 7); 
        if (monthTotals[monthKey]) {
            monthTotals[monthKey] += expense.price;
        } else {
            monthTotals[monthKey] = expense.price;
        }
    });

    const sortedMonths = Object.keys(monthTotals).sort();
    const data = sortedMonths.map(month => monthTotals[month]);

    barChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sortedMonths,
            datasets: [{
                label: 'Expenses by Month',
                data: data,
                backgroundColor: '#36A2EB',
                borderColor: '#36A2EB',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

/**
 * Exports to PDF.
 */
function exportToPDF() {
    const element = document.body; 
    const opt = {
        margin:       0.5,
        filename:     'expense_report.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
}

/**
 * Exports to CSV.
 */
function exportToCSV() {
    let csvContent = "data:text/csv;charset=utf-8,Category,Description,Price,Date\n";
    expenses.forEach(e => {
        const cleanDesc = e.description.replace(/,/g, " "); 
        // Save date in standard format for CSV
        const row = `${e.category},${cleanDesc},${e.price},${e.date}`;
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "expenses_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}



