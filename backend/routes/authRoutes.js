  const express = require("express");
  const bcrypt = require("bcryptjs");
  const jwt = require("jsonwebtoken");
  const User = require("../models/User");
  const authMiddleware = require("../middleware/authMiddleware");

  const router = express.Router();


  router.get("/profile", authMiddleware, (req, res) => {
      res.json({
          message: "Profile accessed successfully",
          user: req.user
      });
  });


  router.post("/register", async (req, res) => {
      try {
          const { username, password, aadhaar,role } = req.body;

          
          if (!username || !password || !aadhaar) {
              return res.json({ message: "All fields are required" });
          }

          
          const existingUser = await User.findOne({ 
              $or: [{ aadhaar }, { username }] 
          });
          
          if (existingUser) {
              return res.json({ 
                  message: "Username or Aadhaar already registered" 
              });
          }

          
          const hashedPassword = await bcrypt.hash(password, 12);

          const newUser = new User({
              username,
              password: hashedPassword,
              aadhaar,
              role: role === "admin" ? "admin" : "user"   
          });

          await newUser.save();

          res.json({ 
              message: "User registered successfully",
              user: {
                  id: newUser._id,
                  username: newUser.username,
                  aadhaar: newUser.aadhaar,
                  role: newUser.role
              }
          });
      } catch (error) {
          console.error("Registration error:", error);
          res.json({ message: "Registration failed" });
      }
  });


  router.post("/login", async (req, res) => {
    console.log("LOGIN ", req.body);

    try {
      const { username, password, aadhaar } = req.body;

      if ((!username && !aadhaar) || !password) {
        return res.json({ message: "Username/Aadhaar and password required" });
      }

      const user = await User.findOne({
        $or: [
          { username: username },
          { aadhaar: username }
        ]
      });

      if (!user) {
        return res.json({ message: "User not found" });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.json({ message: "Wrong password" });
      }
const token = jwt.sign(
  {
    id: user._id,
    role: user.role 
  },
  process.env.JWT_SECRETKEY,
  { expiresIn: "1d" }
);

      return res.json({
        message: "Login success",
        token,
        user
      });

    } catch (err) {
      console.error("LOGIN ERROR:", err);
      return res.json({ message: "Server error" });
    }
  });

  module.exports = router;