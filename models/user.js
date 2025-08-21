const mongoose = require("mongoose")
const Schema = mongoose.Schema;

const userSchema = new Schema({
    email: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    googleId: { type: String, required: true },
    role: { type: String, enum: ["instructor", "student"], default: "student" },
    walletAddress: { type: String, default: null }, 
    totalTokens: { type: Number, default: null } // students will have learnChain tokens, instructors will have DAO tokens
})

const UserModel = mongoose.model("User", userSchema);

module.exports = {
    UserModel
};