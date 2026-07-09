const Listing = require("../models/listing");
const Review = require("../models/review");

// =========================================
// SIGNUP FORM
// =========================================
module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup");
};

// =========================================
// LOGIN FORM
// =========================================
module.exports.renderLoginForm = (req, res) => {
    res.render("users/login");
};

// =========================================
// LOGOUT
// =========================================
module.exports.logout = (req, res, next) => {
    try {
        req.logout((err) => {
            if (err) return next(err);

            req.flash("success", "Logged out successfully!");
            res.redirect("/listings");
        });
    } catch (err) {
        console.error("LOGOUT ERROR:", err.message);
        res.redirect("/listings");
    }
};

// =========================================
// PROFILE (CLEAN + SAFE + SCALABLE)
// =========================================
module.exports.profile = async (req, res) => {
    try {
        if (!req.user) {
            req.flash("error", "Please login first!");
            return res.redirect("/users/login");
        }

        const userId = req.user._id;

        // Fetch user listings
        const listings = await Listing.find({ owner: userId })
            .select("title price location country images createdAt")
            .sort({ createdAt: -1 })
            .lean();

        // Count stats in parallel (faster)
        const [totalReviews] = await Promise.all([
            Review.countDocuments({ author: userId })
        ]);

        const totalListings = listings.length;
        const wishlistCount = 0; // future feature

        return res.render("users/profile", {
            user: req.user,
            listings,
            totalListings,
            totalReviews,
            wishlistCount
        });

    } catch (err) {
        console.error("PROFILE ERROR:", err.message);

        req.flash("error", "Unable to load profile");
        return res.redirect("/listings");
    }
};

// =========================================
// LOGIN SUCCESS HANDLER (SMART REDIRECT)
// =========================================
module.exports.login = (req, res) => {
    const redirectUrl = req.session.redirectUrl || "/listings";
    delete req.session.redirectUrl;

    req.flash(
        "success",
        `Welcome back, ${req.user.username}!`
    );

    res.redirect(redirectUrl);
};

// =========================================
// SIGNUP HANDLER (READY FOR EXTENSION)
// =========================================
module.exports.signup = async (req, res) => {
    try {
        // future logic placeholder (email verification, profile creation, etc.)
        res.redirect("/users/login");

    } catch (err) {
        console.error("SIGNUP ERROR:", err.message);
        req.flash("error", "Signup failed");
        res.redirect("/users/signup");
    }
};