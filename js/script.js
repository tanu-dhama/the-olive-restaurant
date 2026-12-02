
document.addEventListener("DOMContentLoaded", function () {

    // ==============================
    // 1. MOBILE NAVIGATION
    // ==============================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", function () {
            menuToggle.classList.toggle("active");
            navLinks.classList.toggle("active");
        });

        // Close menu after clicking a navigation link
        navLinks.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                menuToggle.classList.remove("active");
                navLinks.classList.remove("active");
            });
        });

        // Close menu with Escape key
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                menuToggle.classList.remove("active");
                navLinks.classList.remove("active");
            }
        });
    }


   

   
    // ==============================
    // 2. RESERVATION FORM - BACKEND
    // ==============================

    const reservationForm = document.getElementById("reservationForm");
    const formMessage = document.getElementById("formMessage");

    if (reservationForm) {

        const dateInput = reservationForm.querySelector('input[type="date"]');

        if (dateInput) {
            const today = new Date();
            const localDate = new Date(
                today.getTime() - today.getTimezoneOffset() * 60000
            ).toISOString().split("T")[0];

            dateInput.min = localDate;
        }

        reservationForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!reservationForm.checkValidity()) {
                reservationForm.reportValidity();
                return;
            }

            const submitButton = reservationForm.querySelector(
                'button[type="submit"]'
            );

            const formData = {
                name: document.getElementById("name").value.trim(),
                email: document.getElementById("email").value.trim(),
                phone: document.getElementById("phone").value.trim(),
                guests: document.getElementById("guests").value === "6+"
                    ? 6
                    : Number(document.getElementById("guests").value),
                date: document.getElementById("date").value,
                time: document.getElementById("time").value,
                occasion: document.getElementById("occasion").value,
                special_requests: document.getElementById("message").value.trim()
            };

            try {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";

                formMessage.textContent = "Please wait...";
                formMessage.style.color = "#496b45";

                const response = await fetch(
                    "https://the-olive-restaurant.onrender.com/api/reservations",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(formData)
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Reservation failed."
                    );
                }

                formMessage.textContent =
                    "Your reservation request has been saved! Booking ID: " +
                    result.reservationId;

                formMessage.style.color = "#496b45";

                reservationForm.reset();

            } catch (error) {

                console.error("Reservation error:", error);

                formMessage.textContent =
                    error.message || "Unable to connect to the server. Please try again.";

                formMessage.style.color = "#c0392b";

            } finally {

                submitButton.disabled = false;
                submitButton.textContent = "Request Reservation →";
            }
        });
    }



    // ==============================
    // 3. CONTACT FORM
    // ==============================

    const contactForm = document.getElementById("contactForm");
    const contactFormMessage = document.getElementById("contactFormMessage");

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            if (contactFormMessage) {
                contactFormMessage.textContent =
                    "Thank you for contacting us! This demo form is working, but no message has been sent to the restaurant.";
                contactFormMessage.style.color = "#496b45";
            }

            contactForm.reset();
        });
    }


    // ==============================
    // 4. FOOTER CURRENT YEAR
    // ==============================

    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

});


// CONTACT FORM BACKEND INTEGRATION

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const messageElement = document.getElementById("contactFormMessage");
        const submitButton = contactForm.querySelector('button[type="submit"]');

        const contactData = {
            name: document.getElementById("contactName").value.trim(),
            email: document.getElementById("contactEmail").value.trim(),
            subject: document.getElementById("contactSubject").value.trim(),
            message: document.getElementById("contactMessage").value.trim()
        };

        try {
            submitButton.disabled = true;
            submitButton.textContent = "Sending...";
            messageElement.textContent = "";

            const response = await fetch(
                "https://the-olive-restaurant.onrender.com/api/contact",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(contactData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to send message.");
            }

            messageElement.textContent = "Thank you! Your message has been received successfully.";
            messageElement.style.color = "green";

            contactForm.reset();

        } catch (error) {
            console.error("Contact form error:", error);

            messageElement.textContent = error.message || "Something went wrong. Please try again.";
            messageElement.style.color = "red";

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Send Message →";
        }
    });
}
