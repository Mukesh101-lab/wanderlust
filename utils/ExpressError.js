class ExpressError extends Error {
    constructor(statusCode = 500, message = "Something went wrong", isOperational = true) {
        super(message);

        this.statusCode = statusCode;
        this.message = message;
        this.isOperational = isOperational;
        this.name = "ExpressError";

        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

module.exports = ExpressError;