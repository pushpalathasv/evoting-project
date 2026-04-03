const jwt = require("jsonwebtoken"); 

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.json({ message: "No token, access denied" });
        }

        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.json({ message: "No token, access denied" });
        }

        const verified = jwt.verify(token, process.env.JWT_SECRETKEY);
        req.user = verified;
        next();
    } catch (error) {
        console.error("Token verification error:", error);
        return res.json({ message: "Invalid token" });
    }
};

module.exports = authMiddleware;