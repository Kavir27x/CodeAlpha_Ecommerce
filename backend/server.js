
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const app = express();

/* =========================================
   1. BASIC SECURITY
========================================= */

app.disable("x-powered-by");

app.use(helmet());

/* =========================================
   2. CORS CONFIGURATION
========================================= */

const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500"
];

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false
}));

/* =========================================
   3. REQUEST BODY LIMIT
========================================= */

app.use(express.json({
    limit: "100kb"
}));

/* =========================================
   4. ENVIRONMENT CHECK
========================================= */

console.log("Admin Email Loaded:", Boolean(process.env.ADMIN_EMAIL));
console.log("Admin Hash Loaded:", Boolean(process.env.ADMIN_PASSWORD_HASH));
console.log("JWT Secret Loaded:", Boolean(process.env.JWT_SECRET));

/* =========================================
   5. PRODUCT ROUTES
========================================= */

const productRoutes = require("./routes/productRoutes");
app.use("/api/products", productRoutes);

/* =========================================
   6. ORDER ROUTES
========================================= */

const orderRoutes = require("./routes/orderRoutes");
app.use("/api/orders", orderRoutes);

/* =========================================
   7. ADMIN ROUTES
========================================= */

const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);

/* =========================================
   8. CUSTOMER ROUTES
========================================= */

const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);

/* =========================================
   9. HOME ROUTE
========================================= */

app.get("/", (req, res) => {
    res.status(200).send("ShopEase Backend is Running!");
});

/* =========================================
   10. API HEALTH CHECK
========================================= */

app.get("/api/health", (req, res) => {
    const isConnected = mongoose.connection.readyState === 1;

    res.status(isConnected ? 200 : 503).json({
        success: isConnected,
        message: isConnected
            ? "ShopEase API is working!"
            : "Database connection unavailable.",
        database: isConnected ? "Connected" : "Disconnected"
    });
});

/* =========================================
   11. 404 HANDLER
========================================= */

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });
});

/* =========================================
   12. GLOBAL ERROR HANDLER
========================================= */

app.use((error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    console.error("API Error:", error.message);

    // Invalid JSON
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body."
        });
    }

    // Request body too large
    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body is too large."
        });
    }

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

/* =========================================
   13. MONGODB CONNECTION
========================================= */

async function startServer() {
    try {
        console.log("Checking MongoDB Connection...");

        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI missing. Check backend/.env file.");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`ShopEase server running on port ${PORT}`);
            console.log("Allowed frontend origins:");

            allowedOrigins.forEach(origin => {
                console.log("- " + origin);
            });
        });

    } catch (error) {
        console.error("Backend Startup Failed!");
        console.error("Error:", error.message);

        process.exit(1);
    }
}

startServer();
