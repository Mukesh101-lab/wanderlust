// ================= CORE SETUP =================
const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

require("dotenv").config();
const adminRouter = require("./routers/admin.js");

// ================= UTILITIES =================
const ExpressError = require("./utils/ExpressError");

// ================= MODELS =================
const User = require("./models/user");

// ================= ROUTES =================
const authRoutes = require("./routers/auth");
const userRouter = require("./routers/user");
const listingsRouter = require("./routers/listing");
const reviewRouter = require("./routers/review");
const bookingRouter = require("./routers/booking");

// ================= AUTH =================
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

// ================= CONFIG =================
// const mongoose = require("mongoose");

const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const PORT = process.env.PORT || 8080;

const MONGO_URL =
    process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";

const SESSION_SECRET =
    process.env.SESSION_SECRET || "wanderlustSecret";

async function connectDB() {
    try {
        console.log("Mongo URL:", process.env.ATLASDB_URL);
        await mongoose.connect(MONGO_URL);
        console.log("MongoDB Atlas Connected");
        app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("Connection Error:", err);
    }
}

connectDB();

// ================= VIEW ENGINE =================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// ================= BASIC MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// ================= SESSION CONFIG =================
const store = MongoStore.create({
    mongoUrl: MONGO_URL,
    touchAfter: 24 * 3600,
    
});

store.on("error", (err) => {
    console.error("Mongo Session Store Error:", err);
});

const isProduction = process.env.NODE_ENV === "production";

const sessionConfig = {
    store,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 1000 * 60 * 60 * 24 * 7,
    },
};

app.set("trust proxy", 1);
app.use(session(sessionConfig));
app.use(flash());

// ================= PASSPORT CONFIG =================
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


// ================= GLOBAL VARIABLES =================
app.use((req, res, next) => {
    res.locals.currUser = req.user || null;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

// ================= ROUTES =================
app.use("/auth", authRoutes);
app.use("/users", userRouter);
app.use("/listings", listingsRouter);
app.use("/", reviewRouter);
app.use("/bookings", bookingRouter);
app.use("/admin", adminRouter);

// ================= HOME =================
app.get("/", (req, res) => {
    res.redirect("/listings");
});

// ================= 404 HANDLER =================
app.all("*", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// ================= ERROR HANDLER =================
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    res.status(statusCode).render("error", {
        err: {
            statusCode,
            message: err.message || "Something went wrong",
        },
    });
});

// ================= START SERVER =================
