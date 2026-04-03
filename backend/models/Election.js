const mongoose = require("mongoose");

const electionSchema = new mongoose.Schema({
    isActive:{
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model("Election" , electionSchema);