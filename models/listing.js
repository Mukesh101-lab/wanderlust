const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review");

// =========================
// IMAGE SCHEMA
// =========================
const imageSchema = new Schema(
    {
        url: {
            type: String,
            required: true
        },
        filename: {
            type: String,
            required: true
        }
    },
    { _id: false }
);

// Thumbnail virtual (Cloudinary optimized)
imageSchema.virtual("thumbnail").get(function () {
    return this.url.replace("/upload", "/upload/w_300,h_200,c_fill,q_auto");
});

// =========================
// LISTING SCHEMA
// =========================
const listingSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        images: [imageSchema],

        price: {
            type: Number,
            required: true,
            min: 0,
            max: 10000000
        },

        location: {
            type: String,
            required: true,
            trim: true,
            index: true
        },

        country: {
            type: String,
            required: true,
            trim: true,
            index: true
        },

        reviews: [
            {
                type: Schema.Types.ObjectId,
                ref: "Review"
            }
        ],

        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        geometry: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point"
            },
            coordinates: {
                type: [Number],
                default: [77.209, 28.6139]
            }
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

module.exports = mongoose.model("Listing", listingSchema);