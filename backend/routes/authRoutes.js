
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../database/db");
const verifyAdmin = require("../middleware/authMiddleware");

// Get Admin Profile
router.get("/profile", verifyAdmin, (req, res) => {
    try {
        const admin = db.prepare(
            "SELECT id, name, email FROM admins WHERE id = ?"
        ).get(req.admin.id);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found."
            });
        }

        res.json({
            success: true,
            admin
        });

    } catch (error) {
        console.error("Profile loading error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load admin profile."
        });
    }
});

// Update Admin Profile
router.put("/profile", verifyAdmin, (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingAdmin = db.prepare(
            "SELECT id FROM admins WHERE email = ? AND id != ?"
        ).get(normalizedEmail, req.admin.id);

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "This email is already in use."
            });
        }

        db.prepare(`
            UPDATE admins
            SET name = ?, email = ?
            WHERE id = ?
        `).run(name.trim(), normalizedEmail, req.admin.id);

        res.json({
            success: true,
            message: "Profile updated successfully."
        });

    } catch (error) {
        console.error("Profile update error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
});

// Change Admin Password
router.put("/change-password", verifyAdmin, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Both passwords are required."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters."
            });
        }

        const admin = db.prepare(
            "SELECT password_hash FROM admins WHERE id = ?"
        ).get(req.admin.id);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found."
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            admin.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const newPasswordHash = await bcrypt.hash(newPassword, 12);

        db.prepare(
            "UPDATE admins SET password_hash = ? WHERE id = ?"
        ).run(newPasswordHash, req.admin.id);

        res.json({
            success: true,
            message: "Password changed successfully. Please login again."
        });

    } catch (error) {
        console.error("Password change error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to change password."
        });
    }
});

// Admin Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const admin = db.prepare(
            "SELECT id, name, email, password_hash FROM admins WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                id: admin.id,
                name: admin.name,
                email: admin.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            success: true,
            message: "Login successful!",
            token,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to login. Please try again."
        });
    }
});

module.exports = router;
