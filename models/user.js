const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    bio: String,
    profileImage: {
        url: String,
        filename: String,
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    }
}, { timestamps: true });

// ⭐ MUST be before export
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);