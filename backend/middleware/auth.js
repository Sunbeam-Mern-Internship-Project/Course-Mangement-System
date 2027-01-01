const jwt = require("jsonwebtoken");
// Authentication Middleware
const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Check token availability
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token not provided."
            });
        }
        // Extract token
        const token = authHeader.split(" ")[1];
        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Store decoded user details
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
};
// Authorization Middleware
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        // Check authenticated user
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }
        // Check user role
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this resource."
            });
        }
        next();
    };
}
// Export both middlewares
module.exports = {
    authenticate,
    authorize
};
