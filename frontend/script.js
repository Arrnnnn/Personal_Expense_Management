document.addEventListener('DOMContentLoaded', function () {
    const apiBaseUrl = "http://127.0.0.1:8000";
    const sections = document.querySelectorAll('.section');
    const expenseData = [];
    let savingsTarget = { amount: 0, duration: 0 };

    sections.forEach(section => {
        section.addEventListener('click', function () {
            this.classList.toggle('active');
        });
    });

    // Handle savings goal form submission
    document.getElementById('targetForm').addEventListener('submit', async function (e) {
        e.preventDefault();
        savingsTarget.amount = parseFloat(document.getElementById('targetAmount').value);
        savingsTarget.duration = parseInt(document.getElementById('duration').value);

        if (savingsTarget.amount <= 0 || savingsTarget.duration <= 0) {
            alert("Please enter a valid savings goal and duration.");
            return;
        }

        alert(`Goal set! Save $${savingsTarget.amount} in ${savingsTarget.duration} months.`);
        await updateSavingsInsight();
    });

    // Handle expense form submission
    document.getElementById('expenseForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const date = document.getElementById('date').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        const type = document.querySelector('input[name="entryType"]:checked').value;

        if (!date || isNaN(amount) || amount <= 0 || !category) {
            alert("Please fill in all fields with valid data.");
            return;
        }

        expenseData.push({ date, amount, category, type });
        addExpenseToTable(date, amount, category, type);
    });

    function addExpenseToTable(date, amount, category, type) {
        const tableBody = document.getElementById('expenseTableBody');
        const row = `<tr><td>${date}</td><td>${amount}</td><td>${category}</td><td>${type}</td></tr>`;
        tableBody.innerHTML += row;
        updateGraphs();
        updateSavingsInsight();
    }

    async function updateSavingsInsight() {
        if (savingsTarget.amount === 0 || savingsTarget.duration === 0) return;

        let totalSpent = 0;
        let income = 5000;  // Placeholder: Replace dynamically
        expenseData.forEach(entry => {
            if (entry.type === 'Expense') totalSpent += entry.amount;
        });

        // Call the FastAPI backend for savings guidance
        try {
            const response = await fetch(`${apiBaseUrl}/savings_guidance/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    target_savings: savingsTarget.amount,
                    duration_months: savingsTarget.duration,
                    current_expenses: totalSpent,
                    current_income: income
                })
            });

            if (!response.ok) throw new Error(`Server responded with status: ${response.status}`);

            const data = await response.json();
            document.querySelector('#predictiveInsights p').textContent = data.savings_advice;
        } catch (error) {
            console.error("Error:", error);
            alert("Failed to fetch savings guidance. Check console for details.");
        }
    }

    async function predictExpenses() {
        if (expenseData.length < 2) {
            alert("Enter at least two months of expense data for prediction.");
            return;
        }

        let lastTwoMonths = expenseData.slice(-60);
        let totalExpenses = lastTwoMonths.reduce((sum, entry) => sum + (entry.type === 'Expense' ? entry.amount : 0), 0);
        let avgSpendingPerCategory = totalExpenses / 60 || 0;
        
        let categoryTotals = { Food: 0, Entertainment: 0, Rent: 0, Other: 0 };
        lastTwoMonths.forEach(entry => {
            if (entry.type === 'Expense') categoryTotals[entry.category] += entry.amount;
        });

        let highestCategory = Object.keys(categoryTotals).reduce((a, b) => categoryTotals[a] > categoryTotals[b] ? a : b, "Other");

        const requestData = {
            total_income: 5000,
            total_expenses: totalExpenses,
            avg_spending_per_category: avgSpendingPerCategory,
            savings_rate: 0.2,
            percentage_of_income_spent: (totalExpenses / 5000) * 100,
            weekly_spending: totalExpenses / 8,
            is_high_spending: totalExpenses > 10000 ? 1 : 0,
            income_expense_encoded: 1,
            spending_category_encoded: ["Food", "Entertainment", "Rent", "Other"].indexOf(highestCategory)
        };

        console.log("Sending request:", requestData);

        try {
            const response = await fetch(`${apiBaseUrl}/predict_expenses/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) throw new Error(`Server responded with status: ${response.status}`);

            const data = await response.json();
            document.querySelector('#predictiveInsights p').textContent =
                `Predicted expenses for next month: $${data.predicted_expenses.toFixed(2)}. Highest spending category: ${highestCategory}`;
        } catch (error) {
            console.error("Error:", error);
            alert("Failed to fetch predictions. Check console for details.");
        }
    }

    document.getElementById('predictiveInsights').addEventListener('click', predictExpenses);
});

async function fetchSavingsGuidance(targetSavings, duration, currentExpenses, currentIncome) {
    try {
        const response = await fetch("http://127.0.0.1:8000/savings_guidance/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                target_savings: targetSavings,
                duration_months: duration,
                current_expenses: currentExpenses,
                current_income: currentIncome
            })
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        console.log("Response Data:", data);  // Check if response contains expected values
        alert(`Savings Guidance: ${data.savings_advice}`);
    } catch (error) {
        console.error("Error fetching savings guidance:", error);
        alert("Failed to fetch savings guidance. Check console for details.");
    }
}



