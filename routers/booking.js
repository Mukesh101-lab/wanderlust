const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn } = require("../middleware");

const bookingController = require("../controllers/booking");

// ======================================================
// CREATE BOOKING
// POST /bookings
// ======================================================
router.post(
    "/",
    isLoggedIn,
    wrapAsync(bookingController.createBooking)
);

// ======================================================
// GET USER BOOKINGS
// GET /bookings/my
// ======================================================
router.get(
    "/my",
    isLoggedIn,
    wrapAsync(bookingController.myBookings)
);

// ======================================================
// CANCEL BOOKING
// PATCH /bookings/:id/cancel
// (Better REST practice than POST)
// ======================================================
router.patch(
    "/:id/cancel",
    isLoggedIn,
    wrapAsync(bookingController.cancelBooking)
);

module.exports = router;