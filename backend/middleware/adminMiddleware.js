const adminMiddleware = (req, res, next) => { 
    console.log("USER:", req.user);
    if (req.user.role !== "admin") {
        return res.json({ message: "Admin Only" });
    }
    next();
};

module.exports = adminMiddleware;