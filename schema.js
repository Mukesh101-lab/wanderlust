const Joi = require("joi");

// ===============================
// COMMON VALIDATION RULES
// ===============================

const stringReq = (min, max) =>
    Joi.string().trim().min(min).max(max).required();

const numberReq = (min = 0, max = Number.MAX_SAFE_INTEGER) =>
    Joi.number().min(min).max(max).required();

// ===============================
// LISTING VALIDATION SCHEMA
// ===============================

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: stringReq(3, 100),

        description: stringReq(10, 2000),

        price: numberReq(0, 10000000),

        location: stringReq(2, 100),

        country: stringReq(2, 100),
    })
        .required()
        .unknown(false), // strict mode
});

// ===============================
// REVIEW VALIDATION SCHEMA
// ===============================

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number()
            .integer()
            .min(1)
            .max(5)
            .required(),

        comment: stringReq(3, 1000),
    })
        .required()
        .unknown(false),
});