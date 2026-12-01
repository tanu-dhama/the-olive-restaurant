
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const verifyAdmin = require("../middleware/authMiddleware");

// Create a new reservation
router.post("/", (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            guests,
            date,
            time,
            occasion,
            special_requests
        } = req.body;

        // Basic validation
        if (
            !name ||
            !email ||
            !phone ||
            !guests ||
            !date ||
            !time
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        if (
            !Number.isInteger(Number(guests)) ||
            Number(guests) < 1 ||
            Number(guests) > 20
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid number of guests."
            });
        }

        // Save reservation in database
        const insert = db.prepare(`
            INSERT INTO reservations
            (
                name,
                email,
                phone,
                guests,
                date,
                time,
                occasion,
                special_requests
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = insert.run(
            name.trim(),
            email.trim(),
            phone.trim(),
            Number(guests),
            date,
            time,
            occasion || "",
            special_requests || ""
        );

        res.status(201).json({
            success: true,
            message: "Your reservation request has been received!",
            reservationId: result.lastInsertRowid
        });

    } catch (error) {
        console.error("Reservation error:", error);

        res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again."
        });
    }
});

// Get all reservations (Admin)
router.get("/", verifyAdmin, (req, res) => {
    try {
        const reservations = db.prepare(`
            SELECT * FROM reservations
            ORDER BY created_at DESC
        `).all();

        res.json({
            success: true,
            total: reservations.length,
            reservations
        });

    } catch (error) {
        console.error("Fetch reservations error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch reservations."
        });
    }
});

// Update reservation status (Admin)
router.patch("/:id/status", verifyAdmin, (req, res) => {
    try {
        const { status } = req.body;
        const reservationId = Number(req.params.id);

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Cancelled"
        ];

        if (!Number.isInteger(reservationId) || reservationId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation status."
            });
        }

        const result = db.prepare(`
            UPDATE reservations
            SET status = ?
            WHERE id = ?
        `).run(status, reservationId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found."
            });
        }

        res.json({
            success: true,
            message: "Reservation status updated successfully!"
        });

    } catch (error) {
        console.error("Update status error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update reservation status."
        });
    }
});

// Get all customers (Admin)
router.get("/customers", verifyAdmin, (req, res) => {
    try {
        const customers = db.prepare(`
            SELECT
                MIN(id) AS id,
                name,
                email,
                phone,
                COUNT(*) AS totalBookings
            FROM reservations
            GROUP BY LOWER(TRIM(email))
            ORDER BY MAX(created_at) DESC
        `).all();

        res.json({
            success: true,
            total: customers.length,
            customers
        });

    } catch (error) {
        console.error("Fetch customers error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch customers."
        });
    }
});

// Delete reservation (Admin)
router.delete("/:id", verifyAdmin, (req, res) => {
    try {
        const reservationId = Number(req.params.id);

        if (!Number.isInteger(reservationId) || reservationId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID."
            });
        }

        const result = db.prepare(`
            DELETE FROM reservations
            WHERE id = ?
        `).run(reservationId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found."
            });
        }

        res.json({
            success: true,
            message: "Reservation deleted successfully!"
        });

    } catch (error) {
        console.error("Delete reservation error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete reservation."
        });
    }
});

// Monthly Booking Analytics
router.get("/analytics/monthly", verifyAdmin, (req, res) => {
    try {
        const analytics = db.prepare(`
            SELECT
                strftime('%Y-%m', date) AS month,
                COUNT(*) AS totalBookings,
                SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) AS confirmedBookings,
                SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelledBookings
            FROM reservations
            WHERE date IS NOT NULL
            GROUP BY strftime('%Y-%m', date)
            ORDER BY month ASC
        `).all();

        res.json({
            success: true,
            analytics
        });

    } catch (error) {
        console.error("Analytics error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load booking analytics."
        });
    }
});

module.exports = router;
