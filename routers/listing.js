const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, isOwner } = require("../middleware");

const listingController = require("../controllers/listings");
const { upload } = require("../cloudConfig");

// ======================================================
// ALL LISTINGS
// GET /listings
// ======================================================
router.get(
    "/",
    wrapAsync(listingController.index)
);

// ======================================================
// NEW LISTING FORM
// GET /listings/new
// ======================================================
router.get(
    "/new",
    isLoggedIn,
    listingController.renderNewForm
);

// ======================================================
// CREATE LISTING
// POST /listings
// ======================================================
router.post(
    "/",
    isLoggedIn,
    upload.array("listing[images]", 10),
    wrapAsync(listingController.createListing)
);

// ======================================================
// SHOW LISTING
// GET /listings/:id
// ======================================================
router.get(
    "/:id",
    wrapAsync(listingController.showListing)
);

// ======================================================
// EDIT LISTING FORM
// GET /listings/:id/edit
// ======================================================
router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm)
);

// ======================================================
// UPDATE LISTING
// PUT /listings/:id
// ======================================================
router.put(
    "/:id",
    isLoggedIn,
    isOwner,
    upload.array("listing[images]", 10),
    wrapAsync(listingController.updateListing)
);

// ======================================================
// DELETE LISTING
// DELETE /listings/:id
// ======================================================
router.delete(
    "/:id",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.destroyListing)
);

// ======================================================
// DELETE SINGLE IMAGE
// DELETE /listings/:id/images/:imageId
// (Better REST design than /images only)
// ======================================================
router.delete(
    "/:id/images/:imageId",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.deleteImage)
);

module.exports = router;