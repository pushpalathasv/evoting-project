const express = require("express");
const Candidate = require("../models/Candidate");
const User = require("../models/User");
const Election = require("../models/Election");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const upload = require("../middleware/multerMiddleware");

const router = express.Router();


router.use('/images', express.static('uploads/candidates'));

router.get("/status", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const election = await Election.findOne();
        res.json({ isActive: election ? election.isActive : false });
    } catch (error) {
        res.json({ message: "Error fetching election status" });
    }
});


router.get("/candidates", authMiddleware, async (req, res) => {  
    try {
        let candidates = await Candidate.find().sort({ createdAt: -1 });
        
        
        let safeCandidates = candidates.map(candidate => ({
            ...candidate._doc,
            votes: req.user.role === "admin" ? candidate.votes : undefined
        }));
        
        res.json(safeCandidates);
    } catch (error) {
        res.json({ message: "Error fetching candidates" });
    }
});

router.get("/admin/candidates" , authMiddleware, adminMiddleware, async (req, res) => {
    try{
        let candidates = await Candidate.find().sort({ createdAt: -1 });
        res.json(candidates);
    }catch(error){
        res.json({ message: "Error fetching candidates" });
    }
});


router.post("/:id", authMiddleware, async (req, res) => {
    try {
      
        const candidateId = req.params.id;
        
        const election = await Election.findOne();
        if (!election || !election.isActive) {
            return res.status(400).json({ message: "Election not active" });
        }

        const user = await User.findById(req.user.id);  
        if (!user) {
            return res.json({ message: "User not found" });
        }

        if (user.hasVoted) {
            return res.json({ message: "You have already voted" });
        }

        const candidate = await Candidate.findById(candidateId);
        if (!candidate) {
            return res.json({ message: "Candidate not found" });
        }

        candidate.votes += 1;
        await candidate.save();

        user.hasVoted = true;
        await user.save();

       
        const updatedCandidate = await Candidate.findById(candidateId);
        
        res.json({ 
            message: "Vote cast successfully!",
            candidate: updatedCandidate 
        });

    } catch (error) {
        console.error("Voting error:", error);
        res.json({ message: "Voting failed", error: error.message });
    }
});



router.get("/results", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ votes: -1 });
    const winner = candidates[0] || null;

    res.json({
      winner,
      allResults: candidates
    });
  } catch (error) {
    console.error("Results error:", error);
    res.json({ 
      message: "Error fetching results",
      winner: null,
      allResults: [] 
    });
  }
});


router.post("/create", authMiddleware, adminMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { name, party } = req.body;
        const imagePath = req.file ? `/api/vote/images/${req.file.filename}` : null;

        const candidate = new Candidate({ 
            name, 
            party, 
            image: imagePath 
        });
        
        await candidate.save();
        res.json({ message: "Candidate created successfully" });
    } catch (error) {
        console.error("Create candidate error:", error);
        res.json({ message: "Error creating candidate" });
    }
});


router.post("/start", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        let election = await Election.findOne();
        if (!election) {
            election = new Election({ isActive: true });
        } else {
            election.isActive = true;
        }
        await election.save();
        res.json({ message: "Election started successfully" });
    } catch (error) {
        res.json({ message: "Failed to start election" });
    }
});


router.post("/stop", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const election = await Election.findOne();
        if (!election) {
            return res.json({ message: "Election not found" });
        }
        election.isActive = false;
        await election.save();
        res.json({ message: "Election stopped successfully" });
    } catch (error) {
        res.json({ message: "Failed to stop election" });
    }
});

module.exports = router;