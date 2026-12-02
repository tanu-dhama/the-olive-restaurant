const adminToken = sessionStorage.getItem("adminToken");

if (!adminToken) {
    window.location.href = "login.html";
}


function adminFetch(url, options = {}) {
    return fetch(url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${adminToken}`
        }
    });
}
// Load Admin Profile
async function loadAdminProfile() {
    try {
        const response = await adminFetch(
            "https://the-olive-restaurant.onrender.com/api/auth/profile"
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        // Settings Page
        const adminNameInput = document.getElementById("adminName");
        const adminEmailInput = document.getElementById("adminEmail");

        if (adminNameInput) {
            adminNameInput.value = result.admin.name;
        }

        if (adminEmailInput) {
            adminEmailInput.value = result.admin.email;
        }

        // Dashboard Profile
        const dashboardName =
            document.getElementById("dashboardAdminName");

        const dashboardAvatar =
            document.getElementById("dashboardAdminAvatar");

        if (dashboardName) {
            dashboardName.textContent = result.admin.name;
        }

        if (dashboardAvatar) {
            dashboardAvatar.textContent =
                result.admin.name.charAt(0).toUpperCase();
        }

    } catch (error) {
        console.error("Admin profile loading error:", error);
    }
}

const API_URL = "https://the-olive-restaurant.onrender.com/api/reservations";

const tableBody = document.getElementById("reservationTableBody");
const loadingMessage = document.getElementById("loadingMessage");
const refreshBtn = document.getElementById("refreshBtn");

const searchInput = document.getElementById("searchReservation");
const statusFilter = document.getElementById("filterStatus");
const dateFilter = document.getElementById("filterDate");
const clearFiltersBtn = document.getElementById("clearFilters");

let allReservations = [];

// Load reservations
async function loadReservations() {
    loadingMessage.textContent = "Loading reservations...";
    tableBody.innerHTML = "";

    try {
        const response = await adminFetch(API_URL);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load reservations.");
        }

        allReservations = result.reservations;

        // Update statistics
        document.getElementById("totalReservations").textContent =
            allReservations.length;

        document.getElementById("pendingReservations").textContent =
            allReservations.filter(item => item.status === "Pending").length;

        document.getElementById("confirmedReservations").textContent =
            allReservations.filter(item => item.status === "Confirmed").length;

        document.getElementById("cancelledReservations").textContent =
            allReservations.filter(item => item.status === "Cancelled").length;

        // Apply current filters
        filterReservations();

    } catch (error) {
        console.error("Dashboard error:", error);
        loadingMessage.textContent =
            "Unable to load reservations. Please check your backend server.";
    }
}

// Filter and search reservations
function filterReservations() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;
    const selectedDate = dateFilter.value;

    const filteredReservations = allReservations.filter(reservation => {

        const matchesSearch =
            reservation.name.toLowerCase().includes(searchValue) ||
            reservation.phone.includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" ||
            reservation.status === selectedStatus;

        const matchesDate =
            !selectedDate ||
            reservation.date === selectedDate;

        return matchesSearch && matchesStatus && matchesDate;
    });

    displayReservations(filteredReservations);
}

// Display reservations
function displayReservations(reservations) {
    tableBody.innerHTML = "";

    if (reservations.length === 0) {
        loadingMessage.textContent = "No matching reservations found.";
        return;
    }

    loadingMessage.textContent = "";

    reservations.forEach(reservation => {

        const row = document.createElement("tr");

        const values = [
            reservation.id,
            reservation.name,
            reservation.phone,
            reservation.guests,
            reservation.date,
            reservation.time
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        // Status dropdown
        const statusCell = document.createElement("td");
        const select = document.createElement("select");

        ["Pending", "Confirmed", "Cancelled"].forEach(status => {
            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;
            option.selected = reservation.status === status;

            select.appendChild(option);
        });

        select.addEventListener("change", () => {
            updateReservationStatus(
                reservation.id,
                select.value,
                select
            );
        });

        statusCell.appendChild(select);
        row.appendChild(statusCell);

        // Action column
        const actionCell = document.createElement("td");

        // View button
        const viewButton = document.createElement("button");

        viewButton.textContent = "View";
        viewButton.type = "button";

        viewButton.addEventListener("click", () => {
            alert(
                `Customer: ${reservation.name}\n` +
                `Email: ${reservation.email}\n` +
                `Phone: ${reservation.phone}\n` +
                `Guests: ${reservation.guests}\n` +
                `Date: ${reservation.date}\n` +
                `Time: ${reservation.time}\n` +
                `Occasion: ${reservation.occasion || "N/A"}\n` +
                `Special Requests: ${reservation.special_requests || "None"}`
            );
        });

        actionCell.appendChild(viewButton);

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {

            const confirmDelete = confirm(
                "Are you sure you want to delete this reservation?"
            );

            if (confirmDelete) {
                deleteReservation(reservation.id);
            }
        });

        actionCell.appendChild(deleteButton);

        // Add action column
        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });
}

// Update reservation status
async function updateReservationStatus(id, status, selectElement) {
    selectElement.disabled = true;

    try {
        const response = await adminFetch(`${API_URL}/${id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Status update failed.");
        }

        alert("Reservation status updated successfully!");

        await loadReservations();

    } catch (error) {
        alert(error.message);
        await loadReservations();

    } finally {
        selectElement.disabled = false;
    }
}

// Delete reservation
async function deleteReservation(id) {

    try {
        const response = await adminFetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to delete reservation.");
        }

        alert("Reservation deleted successfully!");

        await loadReservations();

    } catch (error) {
        alert(error.message);
    }
}

// Refresh button
refreshBtn.addEventListener("click", loadReservations);

// Search listeners
searchInput.addEventListener("input", filterReservations);
statusFilter.addEventListener("change", filterReservations);
dateFilter.addEventListener("change", filterReservations);

// Clear filters
clearFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    statusFilter.value = "All";
    dateFilter.value = "";

    filterReservations();
});

// Initial load
loadReservations();

// Load customers
async function loadCustomers() {
    const customerTableBody = document.getElementById("customerTableBody");
    const customerLoadingMessage = document.getElementById("customerLoadingMessage");

    customerLoadingMessage.textContent = "Loading customers...";
    customerTableBody.innerHTML = "";

    try {
        const response = await adminFetch(`${API_URL}/customers`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load customers.");
        }

        document.getElementById("totalCustomers").textContent =
            result.total;

        customerLoadingMessage.textContent = "";

        if (result.customers.length === 0) {
            customerLoadingMessage.textContent = "No customers found.";
            return;
        }

        result.customers.forEach(customer => {
            const row = document.createElement("tr");

            const values = [
                customer.id,
                customer.name,
                customer.email,
                customer.phone,
                customer.totalBookings
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            // View customer button
            const actionCell = document.createElement("td");
            const viewButton = document.createElement("button");

            viewButton.textContent = "View";
            viewButton.type = "button";

            viewButton.addEventListener("click", () => {
                alert(
                    `Customer: ${customer.name}\n` +
                    `Email: ${customer.email}\n` +
                    `Phone: ${customer.phone}\n` +
                    `Total Bookings: ${customer.totalBookings}`
                );
            });

            actionCell.appendChild(viewButton);
            row.appendChild(actionCell);

            customerTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Customer dashboard error:", error);
        customerLoadingMessage.textContent =
            "Unable to load customers. Please try again.";
    }
}

// Refresh customers button
document.getElementById("refreshCustomersBtn")
    .addEventListener("click", loadCustomers);

// Initial customer loading
loadCustomers();

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        sessionStorage.removeItem("adminToken");
        window.location.href = "login.html";
    });
}

// Load Monthly Booking Analytics
async function loadMonthlyAnalytics() {
    const chartContainer = document.getElementById("monthlyChart");

    try {
        const response = await adminFetch(
            `${API_URL}/analytics/monthly`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Analytics loading failed.");
        }

        const analytics = result.analytics;

        if (!analytics || analytics.length === 0) {
            chartContainer.innerHTML = "<p>No booking data available yet.</p>";
            return;
        }

        const maxBookings = Math.max(
            ...analytics.map(item => item.totalBookings),
            1
        );

        chartContainer.innerHTML = analytics.map(item => {
            const height = (item.totalBookings / maxBookings) * 180;

            const monthName = new Date(
                item.month + "-01T00:00:00"
            ).toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric"
            });

            return `
                <div class="chart-bar-group">
                    <strong>${item.totalBookings}</strong>
                    <div class="chart-bar"
                         style="height: ${height}px;">
                    </div>
                    <span>${monthName}</span>
                </div>
            `;
        }).join("");

    } catch (error) {
        console.error("Analytics loading error:", error);

        chartContainer.innerHTML =
            "<p>Unable to load booking analytics.</p>";
    }
}
// Update Admin Profile
const adminProfileForm = document.getElementById("adminProfileForm");

if (adminProfileForm) {
    adminProfileForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const name = document.getElementById("adminName").value.trim();
        const email = document.getElementById("adminEmail").value.trim();
        const message = document.getElementById("profileMessage");

        try {
            const response = await adminFetch(
                "https://the-olive-restaurant.onrender.com/api/auth/profile",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ name, email })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            message.style.color = "green";
            message.textContent = result.message;

        } catch (error) {
            message.style.color = "red";
            message.textContent = error.message;
        }
    });
}

// Change Admin Password
const changePasswordForm = document.getElementById("changePasswordForm");

if (changePasswordForm) {
    changePasswordForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const currentPassword =
            document.getElementById("currentPassword").value;

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message =
            document.getElementById("passwordMessage");

        if (newPassword !== confirmPassword) {
            message.style.color = "red";
            message.textContent = "New passwords do not match.";
            return;
        }

        try {
            const response = await adminFetch(
                "https://the-olive-restaurant.onrender.com/api/auth/change-password",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            message.style.color = "green";
            message.textContent = result.message;

            changePasswordForm.reset();

            sessionStorage.removeItem("adminToken");

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {
            message.style.color = "red";
            message.textContent = error.message;
        }
    });
}

// Load chart when dashboard opens
loadMonthlyAnalytics();
loadAdminProfile();

// Sidebar Active Menu Highlighting
const sidebarLinks = document.querySelectorAll(".sidebar-nav a");

sidebarLinks.forEach(link => {
    link.addEventListener("click", function () {

        // Remove active class from all links
        sidebarLinks.forEach(item => {
            item.classList.remove("active");
        });

        // Add active class to clicked link
        this.classList.add("active");

    });
});