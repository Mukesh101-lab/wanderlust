const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");

const {
    validateReview,
    isLoggedIn,
    isReviewAuthor,
} = require("../middleware");

const reviewController = require("../controllers/reviews");

// ======================================================
// CREATE REVIEW
// POST /listings/:id/reviews
// ======================================================
router.post(
    "/listings/:id/reviews",
    isLoggedIn,
    validateReview,
    wrapAsync(reviewController.createReview)
);

// ======================================================
// DELETE REVIEW
// DELETE /listings/:id/reviews/:reviewId
// ======================================================
router.delete(
    "/listings/:id/reviews/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewController.destroyReview)
);

module.exports = router;