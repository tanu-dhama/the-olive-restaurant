
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.style.color = "#555";
    loginMessage.textContent = "Please wait...";

    try {
        const response = await fetch("https://the-olive-restaurant.onrender.com/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        sessionStorage.setItem("adminToken", result.token);

        loginMessage.style.color = "green";
        loginMessage.textContent = "Login successful!";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 700);

    } catch (error) {
        loginMessage.style.color = "red";
        loginMessage.textContent = error.message;
    }
});
