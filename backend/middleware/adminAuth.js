
const jwt = require("jsonwebtoken");

const adminAuth = (req, res, next) => {
    try {
        // Get Authorization Header
        const authHeader = req.headers.authorization;

        // Check Bearer Token
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Admin login required."
            });
        }

        // Extract Token
        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Admin token is missing."
            });
        }

        // Check JWT Secret
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured.");

            return res.status(500).json({
                success: false,
                message: "Authentication configuration error."
            });
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        // Verify Admin Role
        if (
            !decoded ||
            decoded.role !== "admin" ||
            !decoded.email
        ) {
            return res.status(403).json({
                success: false,
                message: "Admin access only."
            });
        }

        // Attach Admin Details
        req.admin = {
            email: decoded.email,
            role: decoded.role
        };

        // Allow Request
        return next();

    } catch (error) {

        console.error("Admin Authentication Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired admin token."
        });
    }
};

module.exports = adminAuth;
