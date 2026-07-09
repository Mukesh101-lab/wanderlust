const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema(
    {
        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
            index: true
        },

        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        checkIn: {
            type: Date,
            required: true
        },

        checkOut: {
            type: Date,
            required: true
        },

        guests: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: ["confirmed", "cancelled", "completed"],
            default: "confirmed",
            index: true
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed", "refunded"],
            default: "pending",
            index: true
        }
    },
    { timestamps: true }
);



// ✅ Important validation: checkIn < checkOut
bookingSchema.pre("validate", function () {

    if (this.checkIn && this.checkOut) {
        if (this.checkOut <= this.checkIn) {
            this.invalidate(
                "checkOut",
                "Check-out must be after check-in"
            );
        }
    }
});

module.exports = mongoose.model("Booking", bookingSchema);