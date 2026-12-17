
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Get admin credentials from .env
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
        const jwtSecret = process.env.JWT_SECRET;

        if (!adminEmail || !adminPasswordHash || !jwtSecret) {
            return res.status(500).json({
                success: false,
                message: "Admin authentication is not configured"
            });
        }

        // Check email
        const emailMatch =
            email.trim().toLowerCase() ===
            adminEmail.trim().toLowerCase();

        // Compare password with bcrypt hash
        const passwordMatch = await bcrypt.compare(
            password,
            adminPasswordHash
        );

        if (!emailMatch || !passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                email: adminEmail,
                role: "admin"
            },
            jwtSecret,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Admin login successful!",
            token: token,
            admin: {
                email: adminEmail,
                role: "admin"
            }
        });

    } catch (error) {
        console.error("Admin Login Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Admin login failed"
        });
    }
});

module.exports = router;
