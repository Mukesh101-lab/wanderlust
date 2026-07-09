const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const reviewSchema = new Schema(
    {
        comment: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 500
        },

        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },

        author: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
            index: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// ⭐ YE LINE MISSING HAI
module.exports = mongoose.model("Review", reviewSchema);