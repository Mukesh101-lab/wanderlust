const Booking = require("../models/booking");
const Listing = require("../models/listing");
const { isAvailable } = require("../utils/availability");

// =========================================
// CREATE BOOKING
// =========================================
module.exports.createBooking = async (req, res) => {
    try {
        const { listingId, checkIn, checkOut } = req.body;

        // =========================
        // 1. BASIC VALIDATION
        // =========================
        if (!listingId || !checkIn || !checkOut) {
            req.flash("error", "All booking fields are required");
            return res.redirect("back");
        }

        const listing = await Listing.findById(listingId);

        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }

        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);

        if (isNaN(startDate) || isNaN(endDate)) {
            req.flash("error", "Invalid date format");
            return res.redirect(`/listings/${listingId}`);
        }

        if (startDate >= endDate) {
            req.flash("error", "Check-out must be after check-in");
            return res.redirect(`/listings/${listingId}`);
        }

        // =========================
        // 2. AVAILABILITY CHECK
        // =========================
        const available = await isAvailable(listingId, startDate, endDate);

        if (!available) {
            req.flash("error", "These dates are already booked!");
            return res.redirect(`/listings/${listingId}`);
        }

        // =========================
        // 3. PRICE CALCULATION
        // =========================
        const MS_PER_DAY = 1000 * 60 * 60 * 24;
        const nights = Math.ceil((endDate - startDate) / MS_PER_DAY);

        if (nights <= 0) {
            req.flash("error", "Invalid booking duration");
            return res.redirect(`/listings/${listingId}`);
        }

        const totalPrice = nights * listing.price;

        // =========================
        // 4. CREATE BOOKING
        // =========================
        const booking = await Booking.create({
            listing: listingId,
            user: req.user._id,
            checkIn: startDate,
            checkOut: endDate,
            totalPrice,
            status: "confirmed",
            paymentStatus: "pending"
        });

        // =========================
        // 5. SUCCESS RESPONSE
        // =========================
        req.flash("success", "Booking confirmed successfully!");
        return res.redirect("/bookings/my");

    } catch (err) {
        console.error("❌ Booking Error:", err.message);

        req.flash(
            "error",
            "Something went wrong while processing your booking"
        );

        return res.redirect("/listings");
    }
};

module.exports.myBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate("listing")
            .sort({ createdAt: -1 });

        res.render("bookings/my", { bookings });

    } catch (err) {
        console.error("❌ Fetch bookings error:", err.message);

        req.flash("error", "Could not load bookings");
        res.redirect("/listings");
    }
};

module.exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            req.flash("error", "Booking not found");
            return res.redirect("/bookings/my");
        }

        // Only allow cancellation of confirmed bookings
        if (booking.status === "cancelled") {
            req.flash("error", "Booking already cancelled");
            return res.redirect("/bookings/my");
        }

        booking.status = "cancelled";
        booking.paymentStatus = "refunded"; // optional future logic

        await booking.save();

        req.flash("success", "Booking cancelled successfully");
        res.redirect("/bookings/my");

    } catch (err) {
        console.error("❌ Cancel booking error:", err.message);

        req.flash("error", "Could not cancel booking");
        res.redirect("/bookings/my");
    }
};