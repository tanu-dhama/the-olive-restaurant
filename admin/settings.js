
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

        document.getElementById("adminName").value = result.admin.name;
        document.getElementById("adminEmail").value = result.admin.email;

    } catch (error) {
        console.error("Profile loading error:", error);
    }
}

loadAdminProfile();

// Update Admin Profile
document.getElementById("adminProfileForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = document.getElementById("adminName").value.trim();
    const email = document.getElementById("adminEmail").value.trim();
    const message = document.getElementById("profileMessage");

    try {
        const response = await adminFetch(
            "https://the-olive-restaurant.onrender.com/api/auth/profile",
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email })
            }
        );

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        message.style.color = "green";
        message.textContent = result.message;

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    }
});

// Change Admin Password
document.getElementById("changePasswordForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("passwordMessage");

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
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ currentPassword, newPassword })
            }
        );

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        message.style.color = "green";
        message.textContent = result.message;

        sessionStorage.removeItem("adminToken");
        this.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    }
});
