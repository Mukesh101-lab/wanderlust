const Listing = require("../models/listing");
const Review = require("../models/review");

// =========================================
// CREATE REVIEW
// =========================================
module.exports.createReview = async (req, res) => {
    try {
        const { id } = req.params;

        const listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        // Prevent empty payload crash
        if (!req.body.review) {
            req.flash("error", "Invalid review data!");
            return res.redirect(`/listings/${id}`);
        }

        const review = new Review(req.body.review);
        review.author = req.user._id;
        review.listing = listing._id;
        
        // Push review into listing
        listing.reviews.push(review);

        // Save both in parallel
        await Promise.all([
            review.save(),
            listing.save()
        ]);

        req.flash("success", "Review added successfully!");
        res.redirect(`/listings/${id}`);

    } catch (err) {
        console.error("REVIEW CREATE ERROR:", err.message);

        req.flash("error", "Failed to add review");
        res.redirect("/listings");
    }
};

// =========================================
// DELETE REVIEW
// =========================================
module.exports.destroyReview = async (req, res) => {
    try {
        const { id, reviewId } = req.params;

        const review = await Review.findById(reviewId);

        if (!review) {
            req.flash("error", "Review not found!");
            return res.redirect(`/listings/${id}`);
        }

        // Optional safety: ensure only author or owner handled in middleware
        await Promise.all([
            Listing.findByIdAndUpdate(id, {
                $pull: { reviews: reviewId }
            }),
            Review.findByIdAndDelete(reviewId)
        ]);

        req.flash("success", "Review deleted successfully!");
        res.redirect(`/listings/${id}`);

    } catch (err) {
        console.error("REVIEW DELETE ERROR:", err.message);

        req.flash("error", "Failed to delete review");
        res.redirect(`/listings/${id}`);
    }
};