module.exports = (fn) => {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch((err) => {
            // optional: debug log
            console.error("Async Error:", err.message);

            next(err);
        });
    };
};