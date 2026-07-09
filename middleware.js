const { listingSchema, reviewSchema } = require("./schema");
const ExpressError = require("./utils/ExpressError");
const Listing = require("./models/listing");
const Review = require("./models/review");

// ===============================
// JOI VALIDATION HELPERS
// ===============================

function handleValidation(schema, data) {
    const { error } = schema.validate(data);

    if (!error) return null;

    return error.details.map((el) => el.message).join(", ");
}

// ===============================
// Validate Listing
// ===============================

module.exports.validateListing = (req, res, next) => {
    const errMsg = handleValidation(listingSchema, req.body);

    if (errMsg) {
        return next(new ExpressError(400, errMsg));
    }

    next();
};

// ===============================
// Validate Review
// ===============================

module.exports.validateReview = (req, res, next) => {
    const errMsg = handleValidation(reviewSchema, req.body);

    if (errMsg) {
        return next(new ExpressError(400, errMsg));
    }

    next();
};

// ===============================
// AUTH CHECK
// ===============================

module.exports.isLoggedIn = (req, res, next) => {
    if (req.isAuthenticated()) return next();

    req.session.redirectUrl = req.originalUrl;

    req.flash("error", "Please login first!");

    return res.redirect("/login");
};

module.exports.isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        req.flash("error", "Admin Access Required!");
        return res.redirect("/");
    }

    next();
};

// ===============================
// CHECK LISTING OWNER
// ===============================

module.exports.isOwner = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        if (!req.user || !listing.owner?.equals(req.user._id)) {
            req.flash("error", "You are not authorized!");
            return res.redirect(`/listings/${req.params.id}`);
        }

        next();
    } catch (err) {
        next(err);
    }
};

// ===============================
// CHECK REVIEW AUTHORIZATION
// (Review Author OR Listing Owner)
// ===============================

module.exports.isReviewAuthor = async (req, res, next) => {
    try {
        const { id, reviewId } = req.params;

        const [review, listing] = await Promise.all([
            Review.findById(reviewId),
            Listing.findById(id),
        ]);

        if (!review) {
            req.flash("error", "Review not found!");
            return res.redirect(`/listings/${id}`);
        }

        if (!req.user) {
            req.flash("error", "You must be logged in!");
            return res.redirect("/login");
        }

        const isReviewOwner = review.author?.equals(req.user._id);
        const isListingOwner = listing?.owner?.equals(req.user._id);

        if (isReviewOwner || isListingOwner) {
            return next();
        }

        req.flash(
            "error",
            "You don't have permission to delete this review!"
        );

        return res.redirect(`/listings/${id}`);
    } catch (err) {
        next(err);
    }
};