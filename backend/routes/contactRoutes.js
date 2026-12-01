
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const verifyAdmin = require("../middleware/authMiddleware");

// Submit Contact Message
router.post("/", (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        const insertContact = db.prepare(`
            INSERT INTO contacts (name, email, subject, message)
            VALUES (?, ?, ?, ?)
        `);

        const result = insertContact.run(
            name.trim(),
            email.trim(),
            subject ? subject.trim() : "",
            message.trim()
        );

        res.status(201).json({
            success: true,
            message: "Your message has been sent successfully!",
            contactId: result.lastInsertRowid
        });

    } catch (error) {
        console.error("Contact form error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to send your message."
        });
    }
});


// Get All Contact Messages (Admin Only)
router.get("/", verifyAdmin, (req, res) => {
    try {
        const contacts = db.prepare(`
            SELECT * FROM contacts
            ORDER BY created_at DESC
        `).all();

        res.json({
            success: true,
            contacts
        });

    } catch (error) {
        console.error("Fetch contacts error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load contact messages."
        });
    }
});


// Delete Contact Message (Admin Only)
router.delete("/:id", verifyAdmin, (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact message ID."
            });
        }

        const result = db.prepare(`
            DELETE FROM contacts WHERE id = ?
        `).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact message not found."
            });
        }

        res.json({
            success: true,
            message: "Contact message deleted successfully."
        });

    } catch (error) {
        console.error("Delete contact error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete contact message."
        });
    }
});

module.exports = router;
