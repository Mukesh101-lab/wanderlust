const express = require("express");
const router = express.Router();

const User = require("../models/user");
const Listing = require("../models/listing");
const Review = require("../models/review");

const { isLoggedIn, isAdmin } = require("../middleware");

router.get("/", isLoggedIn, isAdmin, async (req, res) => {

    const totalUsers = await User.countDocuments();
    const totalListings = await Listing.countDocuments();
    const totalReviews = await Review.countDocuments();

    res.render("admin/dashboard", {
        totalUsers,
        totalListings,
        totalReviews,
    });
});

module.exports = router;