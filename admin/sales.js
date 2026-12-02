
const salesForm = document.getElementById("salesForm");
const salesMessage = document.getElementById("salesMessage");
const salesTableBody = document.getElementById("salesTableBody");
const salesSearch = document.getElementById("salesSearch");
const paymentFilter = document.getElementById("paymentFilter");
const salesDateFilter = document.getElementById("salesDateFilter");
const refreshSalesBtn = document.getElementById("refreshSalesBtn");

const salesToken = sessionStorage.getItem("adminToken");
const SALES_API = "https://the-olive-restaurant.onrender.com/api/sales";

// Protect Sales Page
if (!salesToken) {
    window.location.href = "login.html";
}

// Authorized API requests
function salesFetch(url, options = {}) {
    return fetch(url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${salesToken}`
        }
    });
}

// Load all sales
async function loadSales() {
    try {
        const response = await salesFetch(SALES_API);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load sales.");
        }

        if (result.sales.length === 0) {
            salesTableBody.innerHTML = `
                <tr>
                    <td colspan="7">No sales records found.</td>
                </tr>
            `;
            return;
        }

        salesTableBody.innerHTML = result.sales.map(sale => `
            <tr>
                <td>${sale.id}</td>
                <td>${sale.customer_name || "Walk-in Customer"}</td>
                <td>${sale.description}</td>
                <td>₹${Number(sale.amount).toFixed(2)}</td>
                <td>${sale.payment_method}</td>
                <td>${sale.sale_date}</td>
<td>
    <button
    class="edit-sale-btn"
    onclick="editSale(${sale.id})"
    style="background:#315d43; color:white; margin-right:5px;"
>
    Edit
</button>

<button
    class="delete-sale-btn"
    onclick="deleteSale(${sale.id})"
>
    Delete
</button>
</td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Sales loading error:", error);

        salesTableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load sales.</td>
            </tr>
        `;
    }
}
// Combined Sales Search and Payment Filter
function filterSales() {
    const searchValue = salesSearch.value.toLowerCase().trim();
    const selectedPayment = paymentFilter.value.toLowerCase();
    const selectedDate = salesDateFilter.value;

    const rows = salesTableBody.querySelectorAll("tr");

    rows.forEach(row => {
        const rowText = row.textContent.toLowerCase();
        const paymentCell = row.children[4];

        if (!paymentCell) return;

        const paymentMethod = paymentCell.textContent.toLowerCase();

        const matchesSearch = rowText.includes(searchValue);

        const matchesPayment =
            selectedPayment === "" ||
            paymentMethod === selectedPayment;
            const dateCell = row.children[5];
const saleDate = dateCell.textContent.trim();

const matchesDate =
    selectedDate === "" ||
    saleDate === selectedDate;

       if (matchesSearch && matchesPayment && matchesDate) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}

// Search Event
salesSearch.addEventListener("input", filterSales);

// Payment Filter Event
paymentFilter.addEventListener("change", filterSales);

// Date Filter Event
salesDateFilter.addEventListener("change", filterSales);

// Load Total Revenue Summary
async function loadSalesSummary() {
    const revenueElement = document.getElementById("totalRevenue");
    const salesCountElement = document.getElementById("totalSales");

    try {
        const response = await salesFetch(`${SALES_API}/summary`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load revenue.");
        }

        revenueElement.textContent =
            `₹${Number(result.summary.totalRevenue).toFixed(2)}`;

        salesCountElement.textContent =
            `Total Sales: ${result.summary.totalSales}`;

    } catch (error) {
        console.error("Revenue summary error:", error);
        revenueElement.textContent = "Unable to load";
        salesCountElement.textContent = "Please refresh the page";
    }
}
// Record a new sale
salesForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const saleData = {
        customer_name: document.getElementById("customerName").value.trim(),
        description: document.getElementById("description").value.trim(),
        amount: Number(document.getElementById("amount").value),
        payment_method: document.getElementById("paymentMethod").value,
        sale_date: document.getElementById("saleDate").value
    };

    try {
        salesMessage.style.color = "#555";
        salesMessage.textContent = "Saving sale...";

        const response = await salesFetch(SALES_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(saleData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to save sale.");
        }

        salesMessage.style.color = "green";
        salesMessage.textContent = "Sale recorded successfully!";

        salesForm.reset();

        await loadSales();
        await loadSalesSummary();
await loadMonthlyRevenueAnalytics();
filterSales();

    } catch (error) {
        salesMessage.style.color = "red";
        salesMessage.textContent = error.message;
    }
});

// Load Monthly Revenue Analytics
async function loadMonthlyRevenueAnalytics() {
    const chart = document.getElementById("monthlyRevenueChart");

    try {
        const response = await salesFetch(
            `${SALES_API}/analytics/monthly`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load monthly analytics.");
        }

        if (result.analytics.length === 0) {
            chart.innerHTML = "<p>No sales data available yet.</p>";
            return;
        }

        const maxRevenue = Math.max(
    ...result.analytics.map(item => Number(item.totalRevenue)),
    1
);

chart.innerHTML = `
    <div class="revenue-chart">
        ${result.analytics.map(item => {
            const revenue = Number(item.totalRevenue);
            const barHeight = Math.max((revenue / maxRevenue) * 160, 5);

            return `
                <div class="revenue-bar-group">
                    <strong>₹${revenue.toFixed(0)}</strong>

                    <div
                        class="revenue-bar"
                        style="height: ${barHeight}px;"
                    ></div>

                    <span>${item.month}</span>
                </div>
            `;
        }).join("")}
    </div>
`;

    } catch (error) {
        console.error("Monthly analytics error:", error);
        chart.innerHTML = "<p>Unable to load monthly analytics.</p>";
    }
}

// Edit an Existing Sale
async function editSale(saleId) {
    try {
        const response = await salesFetch(SALES_API);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load sale.");
        }

        const sale = result.sales.find(item => item.id === saleId);

        if (!sale) {
            alert("Sale not found.");
            return;
        }

        document.getElementById("editCustomerName").value =
            sale.customer_name || "";

        document.getElementById("editDescription").value =
            sale.description;

        document.getElementById("editAmount").value =
            sale.amount;

        document.getElementById("editPaymentMethod").value =
            sale.payment_method;

        document.getElementById("editSaleDate").value =
            sale.sale_date;

        document.getElementById("editSaleModal").style.display = "flex";

        document.getElementById("editSaleForm").dataset.saleId = saleId;

    } catch (error) {
        console.error("Edit sale error:", error);
        alert(error.message);
    }
}

// Submit Updated Sale
const editSaleForm = document.getElementById("editSaleForm");

editSaleForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const saleId = this.dataset.saleId;

    const updatedSale = {
        customer_name: document.getElementById("editCustomerName").value.trim(),
        description: document.getElementById("editDescription").value.trim(),
        amount: Number(document.getElementById("editAmount").value),
        payment_method: document.getElementById("editPaymentMethod").value,
        sale_date: document.getElementById("editSaleDate").value
    };

    const message = document.getElementById("editSaleMessage");

    try {
        message.style.color = "#555";
        message.textContent = "Updating sale...";

        const response = await salesFetch(`${SALES_API}/${saleId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedSale)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update sale.");
        }

        message.style.color = "green";
        message.textContent = "Sale updated successfully!";

        await loadSales();
        await loadSalesSummary();
        await loadMonthlyRevenueAnalytics();
        filterSales();

        setTimeout(() => {
            document.getElementById("editSaleModal").style.display = "none";
            message.textContent = "";
        }, 1000);

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    }
});

// Close Edit Sale Modal
const closeEditModal = document.getElementById("closeEditModal");

closeEditModal.addEventListener("click", function() {
    document.getElementById("editSaleModal").style.display = "none";

    document.getElementById("editSaleMessage").textContent = "";

    document.getElementById("editSaleForm").reset();
});

// Delete a sale
async function deleteSale(saleId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this sale?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await salesFetch(`${SALES_API}/${saleId}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete sale.");
        }

        alert("Sale deleted successfully!");

        await loadSales();
        await loadSalesSummary();

    } catch (error) {
        console.error("Delete sale error:", error);
        alert(error.message);
    }
}
// Refresh Sales Data
refreshSalesBtn.addEventListener("click", async function () {
    await loadSales();
    await loadSalesSummary();
    await loadMonthlyRevenueAnalytics();
    filterSales();
});
// Load records when page opens
loadSales();
loadSalesSummary();
loadMonthlyRevenueAnalytics();
