const Booking = require("../models/booking");


module.exports.isAvailable = async (listingId, checkIn, checkOut) => {
    try {
        const conflict = await Booking.exists({
            listing: listingId,
            status: "confirmed",
            $or: [
                {
                    checkIn: { $lt: checkOut },
                    checkOut: { $gt: checkIn }
                }
            ]
        });

        return !conflict;

    } catch (err) {
        console.error("❌ Availability check failed:", err.message);
        throw new Error("Could not verify availability");
    }
};