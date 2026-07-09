const express = require("express");
const router = express.Router();

const passport = require("passport");
const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn } = require("../middleware");

const userController = require("../controllers/users");

// ======================================================
// SIGNUP
// GET /users/signup
// POST /users/signup
// ======================================================
router.route("/signup")
    .get(userController.renderSignupForm)
    .post(wrapAsync(userController.signup));

// ======================================================
// LOGIN
// GET /users/login
// POST /users/login
// ======================================================
router.route("/login")
    .get(userController.renderLoginForm)
    .post(
        passport.authenticate("local", {
            failureRedirect: "/users/login",
            failureFlash: true,
        }),
        userController.login
    );

// ======================================================
// PROFILE
// GET /users/profile
// ======================================================
router.get(
    "/profile",
    isLoggedIn,
    wrapAsync(userController.profile)
);

// ======================================================
// LOGOUT
// GET /users/logout
// ======================================================
router.get(
    "/logout",
    wrapAsync(userController.logout)
);

module.exports = router;