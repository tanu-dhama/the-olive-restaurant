
// Admin Login Protection
const adminToken = sessionStorage.getItem("adminToken");

if (!adminToken) {
    window.location.href = "login.html";
}

// Secure Admin API Request
function contactsFetch(url, options = {}) {
    return fetch(url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${adminToken}`
        }
    });
}

// Prevent HTML Injection
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

// Load Contact Messages
async function loadContactMessages() {
    const tableBody = document.getElementById("contactTableBody");
    const loadingMessage = document.getElementById("contactLoadingMessage");

    try {
        loadingMessage.textContent = "Loading messages...";

        const response = await contactsFetch(
            "https://the-olive-restaurant.onrender.com/api/contact"
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load messages.");
        }

        tableBody.innerHTML = "";

        if (!result.contacts || result.contacts.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No contact messages found.</td>
                </tr>
            `;
            loadingMessage.textContent = "";
            return;
        }

        result.contacts.forEach(contact => {
            const row = document.createElement("tr");

            const date = contact.created_at
                ? new Date(contact.created_at + " UTC").toLocaleString()
                : "N/A";

            
row.innerHTML = `
    <td>${escapeHTML(contact.id)}</td>
    <td>${escapeHTML(contact.name)}</td>
    <td>${escapeHTML(contact.email)}</td>
    <td>${escapeHTML(contact.subject || "N/A")}</td>
    <td>${escapeHTML(contact.message)}</td>
    <td>${escapeHTML(date)}</td>
    <td>
        <button type="button" class="delete-btn">
            Delete
        </button>
    </td>
`;

const deleteButton = row.querySelector(".delete-btn");

deleteButton.addEventListener("click", function () {
    deleteContactMessage(contact.id);
});


            tableBody.appendChild(row);
        });

        loadingMessage.textContent = "";

    } catch (error) {
        console.error("Contact messages loading error:", error);

        loadingMessage.textContent = error.message;
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load contact messages.</td>
            </tr>
        `;
    }
}

// Refresh Button
const refreshContactsBtn = document.getElementById("refreshContactsBtn");

if (refreshContactsBtn) {
    refreshContactsBtn.addEventListener("click", loadContactMessages);
}

// Initial Load
loadContactMessages();

// Delete Contact Message
async function deleteContactMessage(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this contact message?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await contactsFetch(
            `https://the-olive-restaurant.onrender.com/api/contact/${id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete message.");
        }

        alert("Contact message deleted successfully!");

        loadContactMessages();

    } catch (error) {
        console.error("Delete contact error:", error);

        alert(error.message || "Something went wrong.");
    }
}
