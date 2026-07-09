const Listing = require("../models/listing");
const Booking = require("../models/booking");
const { cloudinary } = require("../cloudConfig");

// =========================================
// HELPERS
// =========================================
const isOverlapping = (aStart, aEnd, bStart, bEnd) =>
    aStart < bEnd && aEnd > bStart;

const toNumber = (val) => Number(val) || 0;

// =========================================
// CREATE LISTING
// =========================================
module.exports.createListing = async (req, res) => {
    try {
        const listing = new Listing(req.body.listing);
        listing.owner = req.user._id;

        if (req.files?.length) {
            listing.images = req.files.map(file => ({
                url: file.path,
                filename: file.filename,
            }));
        }

        await listing.save();

        req.flash("success", "Listing created successfully!");
        res.redirect("/listings");

    } catch (err) {
        console.error("CREATE LISTING ERROR:", err.message);
        req.flash("error", "Failed to create listing");
        res.redirect("/listings/new");
    }
};

// =========================================
// INDEX (SEARCH + SORT)
// =========================================
module.exports.index = async (req, res) => {
    try {
        const search = req.query.search?.trim() || "";
        const price = req.query.price || "";

        const filter = search
            ? {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { location: { $regex: search, $options: "i" } },
                    { country: { $regex: search, $options: "i" } }
                ]
            }
            : {};

        let query = Listing.find(filter);

        if (price === "low") query = query.sort({ price: 1 });
        if (price === "high") query = query.sort({ price: -1 });

        const allListings = await query.lean();

        res.render("listings/index.ejs", {
            allListings,
            search,
            price
        });

    } catch (err) {
        console.error("INDEX ERROR:", err.message);
        req.flash("error", "Failed to load listings");
        res.redirect("/");
    }
};

// =========================================
// SHOW LISTING
// =========================================
module.exports.showListing = async (req, res) => {
    try {
        const { id } = req.params;

        const listing = await Listing.findById(id)
            .populate("owner")
            .populate({
                path: "reviews",
                populate: { path: "author" }
            });

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        const bookings = await Booking.find({
            listing: id,
            status: "confirmed"
        })
            .select("checkIn checkOut")
            .lean();

        res.render("listings/show", {
            listing,
            bookings: bookings || []
        });

    } catch (err) {
        console.error("SHOW LISTING ERROR:", err.message);
        req.flash("error", "Something went wrong");
        res.redirect("/listings");
    }
};

// =========================================
// EDIT FORM
// =========================================
module.exports.renderEditForm = async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        res.render("listings/edit.ejs", { listing });

    } catch (err) {
        req.flash("error", "Error loading edit page");
        res.redirect("/listings");
    }
};

// =========================================
// UPDATE LISTING
// =========================================
module.exports.updateListing = async (req, res) => {
    try {
        const { id } = req.params;

        const listing = await Listing.findByIdAndUpdate(
            id,
            { ...req.body.listing },
            { new: true, runValidators: true }
        );

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        if (req.files?.length) {
            const newImages = req.files.map(file => ({
                url: file.path,
                filename: file.filename,
            }));

            listing.images.push(...newImages);
            await listing.save();
        }

        req.flash("success", "Listing updated successfully!");
        res.redirect(`/listings/${id}`);

    } catch (err) {
        console.error("UPDATE ERROR:", err.message);
        req.flash("error", "Update failed");
        res.redirect("/listings");
    }
};

// =========================================
// DELETE LISTING
// =========================================
module.exports.destroyListing = async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        if (listing.images?.length) {
            await Promise.all(
                listing.images.map(img =>
                    img.filename
                        ? cloudinary.uploader.destroy(img.filename)
                        : null
                )
            );
        }

        await Listing.findByIdAndDelete(req.params.id);

        req.flash("success", "Listing deleted successfully!");
        res.redirect("/listings");

    } catch (err) {
        console.error("DELETE ERROR:", err.message);
        req.flash("error", "Delete failed");
        res.redirect("/listings");
    }
};

// =========================================
// DELETE IMAGE
// =========================================
module.exports.deleteImage = async (req, res) => {
    try {
        const { id } = req.params;
        const { filename } = req.body;

        if (!filename) {
            req.flash("error", "Image not found!");

            // OLD
            // return res.redirect("back");

            // NEW
            return res.redirect(`/listings/${id}/edit`);
        }

        await cloudinary.uploader.destroy(filename);

        await Listing.findByIdAndUpdate(id, {
            $pull: { images: { filename } }
        });

        req.flash("success", "Image deleted!");
        return res.redirect(`/listings/${id}/edit`);

    } catch (err) {
        req.flash("error", "Failed to delete image");

        // OLD
        // return res.redirect("back");

        // NEW
        return res.redirect(`/listings/${req.params.id}/edit`);
    }

};

// =========================================
// BOOKING HELPERS
// =========================================
module.exports.bookListing = async (req, res) => {
    try {
        const { checkIn, checkOut } = req.body;

        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        if (!checkIn || !checkOut) {
            req.flash("error", "Please select dates!");

            // OLD
            // return res.redirect("back");

            // NEW
            return res.redirect(`/listings/${listing._id}`);

        }

        const start = new Date(checkIn);
        const end = new Date(checkOut);

        if (start >= end) {
            req.flash("error", "Invalid date range!");
            return res.redirect(`/listings/${listing._id}`);
        }

        const existingBookings = await Booking.find({
            listing: listing._id,
            status: "confirmed"
        });

        const conflict = existingBookings.some(b =>
            isOverlapping(start, end, b.checkIn, b.checkOut)
        );

        if (conflict) {
            req.flash("error", "These dates are already booked!");
            return res.redirect(`/listings/${listing._id}`);
        }

        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

        const totalPrice = days * listing.price;

        await Booking.create({
            listing: listing._id,
            user: req.user._id,
            checkIn: start,
            checkOut: end,
            totalPrice,
            status: "confirmed",
            paymentStatus: "pending"
        });

        req.flash("success", "Booking successful!");
        res.redirect("/bookings/my");

    } catch (err) {
        console.error("BOOKING ERROR:", err.message);
        req.flash("error", "Booking failed!");
        res.redirect("/listings");
    }
};

// =========================================
// USER BOOKINGS
// =========================================
module.exports.myBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate("listing")
            .sort({ createdAt: -1 })
            .lean();

        res.render("bookings/index", { bookings });

    } catch (err) {
        req.flash("error", "Failed to load bookings");
        res.redirect("/listings");
    }
};

// =========================================
// NEW LISTING FORM
// =========================================
module.exports.renderNewForm = (req, res) => {
    try {
        if (!req.user) {
            req.flash("error", "Please login first!");

            // OLD
            // return res.redirect("/login");

            // NEW
            return res.redirect("/auth/login");
        }

        res.render("listings/new");

    } catch (err) {
        console.error("RENDER NEW FORM ERROR:", err.message);
        req.flash("error", "Cannot load create listing page");
        res.redirect("/listings");
    }

};