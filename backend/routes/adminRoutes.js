
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { rateLimit } = require("express-rate-limit");

// ADMIN LOGIN RATE LIMIT
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// ADMIN LOGIN
router.post("/login", adminLoginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // INPUT VALIDATION
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and password are required."
            });
        }

        if (email.length > 254 || password.length > 1024) {
            return res.status(400).json({
                success: false,
                message: "Invalid login credentials format."
            });
        }

        // GET ADMIN CREDENTIALS FROM ENV
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
        const jwtSecret = process.env.JWT_SECRET;

        if (!adminEmail || !adminPasswordHash || !jwtSecret) {
            console.error("Admin authentication configuration missing.");

            return res.status(500).json({
                success: false,
                message: "Admin authentication is not configured."
            });
        }

        // CHECK EMAIL
        const emailMatch =
            email.trim().toLowerCase() ===
            adminEmail.trim().toLowerCase();

        // CHECK PASSWORD
        const passwordMatch = await bcrypt.compare(
            password,
            adminPasswordHash
        );

        if (!emailMatch || !passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        // GENERATE JWT TOKEN
        const token = jwt.sign(
            {
                email: adminEmail,
                role: "admin"
            },
            jwtSecret,
            {
                algorithm: "HS256",
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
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

        return res.status(500).json({
            success: false,
            message: "Admin login failed."
        });
    }
});

module.exports = router;
