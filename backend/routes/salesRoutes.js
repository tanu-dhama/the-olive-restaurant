
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const verifyAdmin = require("../middleware/authMiddleware");

// Add a new sale
router.post("/", verifyAdmin, (req, res) => {
    try {
        const {
            customer_name,
            description,
            amount,
            payment_method,
            sale_date
        } = req.body;

        if (
            !description ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0 ||
            !payment_method ||
            !sale_date
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid sale details."
            });
        }

        const result = db.prepare(`
            INSERT INTO sales (
                customer_name,
                description,
                amount,
                payment_method,
                sale_date
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            customer_name || null,
            description.trim(),
            Number(amount),
            payment_method,
            sale_date
        );

        res.status(201).json({
            success: true,
            message: "Sale recorded successfully!",
            saleId: result.lastInsertRowid
        });

    } catch (error) {
        console.error("Add sale error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to record sale."
        });
    }
});

// Get Monthly Revenue Analytics
router.get("/analytics/monthly", verifyAdmin, (req, res) => {
    try {
        const analytics = db.prepare(`
            SELECT
                strftime('%Y-%m', sale_date) AS month,
                COUNT(*) AS totalSales,
                SUM(amount) AS totalRevenue
            FROM sales
            GROUP BY strftime('%Y-%m', sale_date)
            ORDER BY month ASC
        `).all();

        res.json({
            success: true,
            analytics
        });

    } catch (error) {
        console.error("Monthly revenue analytics error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load monthly revenue analytics."
        });
    }
});
// Get Total Revenue
router.get("/summary", verifyAdmin, (req, res) => {
    try {
        const summary = db.prepare(`
            SELECT
                COUNT(*) AS totalSales,
                COALESCE(SUM(amount), 0) AS totalRevenue
            FROM sales
        `).get();

        res.json({
            success: true,
            summary
        });

    } catch (error) {
        console.error("Revenue summary error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load revenue summary."
        });
    }
});
// Delete a sale
router.delete("/:id", verifyAdmin, (req, res) => {
    try {
        const saleId = Number(req.params.id);

        if (!Number.isInteger(saleId) || saleId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid sale ID."
            });
        }

        const result = db.prepare(
            "DELETE FROM sales WHERE id = ?"
        ).run(saleId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Sale not found."
            });
        }

        res.json({
            success: true,
            message: "Sale deleted successfully!"
        });

    } catch (error) {
        console.error("Delete sale error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete sale."
        });
    }
});
// Get all sales
router.get("/", verifyAdmin, (req, res) => {
    try {
        const sales = db.prepare(`
            SELECT * FROM sales
            ORDER BY sale_date DESC, id DESC
        `).all();

        res.json({
            success: true,
            total: sales.length,
            sales
        });

    } catch (error) {
        console.error("Fetch sales error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch sales."
        });
    }
});
// Update an Existing Sale
router.put("/:id", verifyAdmin, (req, res) => {
    try {
        const saleId = Number(req.params.id);

        const {
            customer_name,
            description,
            amount,
            payment_method,
            sale_date
        } = req.body;

        if (
            !description ||
            !amount ||
            Number(amount) <= 0 ||
            !payment_method ||
            !sale_date
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid sale details."
            });
        }

        const result = db.prepare(`
            UPDATE sales
            SET
                customer_name = ?,
                description = ?,
                amount = ?,
                payment_method = ?,
                sale_date = ?
            WHERE id = ?
        `).run(
            customer_name || null,
            description,
            Number(amount),
            payment_method,
            sale_date,
            saleId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Sale not found."
            });
        }

        res.json({
            success: true,
            message: "Sale updated successfully."
        });

    } catch (error) {
        console.error("Update sale error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update sale."
        });
    }
});
module.exports = router;
