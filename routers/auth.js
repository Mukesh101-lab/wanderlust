const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user");
const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");

// ======================
// REGISTER PAGE
// ======================
router.get("/register", (req, res) => {
    res.render("auth/register");
});

// ======================
// REGISTER USER
// ======================
router.post(
    "/register",
    wrapAsync(async (req, res, next) => {
        try {
            console.log("REGISTER BODY =>", req.body);

            const { username, email, password } = req.body;

            const user = new User({ email, username });

            const registeredUser = await User.register(user, password);

            req.login(registeredUser, (err) => {
                if (err) return next(err);

                req.flash("success", "Welcome to Wanderlust!");
                res.redirect("/listings");
            });

        } catch (err) {
            console.log("REGISTER ERROR =>", err);
            req.flash("error", err.message);
            res.redirect("/auth/register");
        }
    })
);

// ======================
// LOGIN PAGE
// ======================
router.get("/login", (req, res) => {
    res.render("auth/login");
});

// ======================
// LOGIN USER
// ======================
router.post(
    "/login",
    (req, res, next) => {
        console.log("LOGIN BODY =>", req.body);
        next();
    },
    passport.authenticate("local", {
        failureRedirect: "/auth/login", // FIXED
        failureFlash: true,
    }),
    (req, res) => {
        req.flash("success", "Welcome back!");
        res.redirect("/listings");
    }
);

// ======================
// LOGOUT USER
// ======================
router.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);


        req.flash("success", "You have been logged out successfully.");
        res.redirect("/listings");
    });


});

module.exports = router;
