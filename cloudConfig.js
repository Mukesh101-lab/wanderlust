const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");
const path = require("path");

// ================= CONFIG CONSTANTS =================

const CLOUD_FOLDER = "Wanderlust";

const ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp"];

const ALLOWED_MIME_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
];

// ================= CLOUDINARY CONFIG =================

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

// ================= SAFE FILE NAME =================

function generatePublicId(file) {
    const name = path.parse(file.originalname).name;

    return `${Date.now()}-${name}`
        .replace(/\s+/g, "-")
        .toLowerCase();
}

// ================= CLOUDINARY STORAGE =================

const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        return {
            folder: CLOUD_FOLDER,

            allowed_formats: ALLOWED_FORMATS,

            resource_type: "image",

            transformation: [
                {
                    width: 1200,
                    height: 800,
                    crop: "fill",
                    quality: "auto",
                    fetch_format: "auto",
                },
            ],

            public_id: generatePublicId(file),
        };
    },
});

// ================= FILE FILTER =================

const fileFilter = (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return cb(null, true);
    }

    return cb(
        new Error(
            "Invalid file type! Only JPG, JPEG, PNG and WEBP are allowed."
        ),
        false
    );
};

// ================= MULTER CONFIG =================

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 10,
    },
});

// ================= EXPORTS =================

module.exports = {
    cloudinary,
    storage,
    upload,
};