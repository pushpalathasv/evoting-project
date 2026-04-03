// ✅ FIXED server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const connectDB = require("./config/db"); 
const path = require("path"); 
const PORT = process.env.PORT || 5000;
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const voteRoutes = require("./routes/voteRoutes");

const app = express();


connectDB();

app.use(cors({
    origin: 'http://localhost:3000', 
}));
app.use(express.json({ limit: '10mb' })); 
app.use(express.urlencoded({ extended: true }));


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use("/api/auth", authRoutes);
app.use("/api/vote", voteRoutes);

app.get("/api", (req, res) => {
    res.json({ message: "E-Voting API running successfully!" });
});

app.get("/test", (req, res) => {
    res.json({ message: "Server Working!" });
});

app.listen(PORT, () => {
    console.log(` Server running on http://localhost:${PORT}`);
});