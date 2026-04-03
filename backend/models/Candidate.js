const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema({
    name: {type: String,  required: true},
    party: {type: String, required: true},
    image:{type: String},
    votes: {type: Number, default:0}
},{ timestamps: true});

module.exports = mongoose.model("candidate" , candidateSchema);