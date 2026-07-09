(() => {
    "use strict";

    // ===============================
    // Bootstrap Form Validation
    // ===============================
    const forms = document.querySelectorAll(".needs-validation");

    Array.from(forms).forEach((form) => {
        form.addEventListener("submit", (event) => {

            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }

            form.classList.add("was-validated");
        });
    });

})();

document.addEventListener("DOMContentLoaded", () => {

    const alerts = document.querySelectorAll(".alert");

    if (!alerts.length) return;

    const HIDE_AFTER = 4000; // easy to configure

    alerts.forEach((alert) => {

        // only auto-hide non-important alerts
        if (alert.classList.contains("alert-important")) return;

        setTimeout(() => {

            // smooth fade out
            alert.classList.add("fade");
            alert.classList.remove("show");

            // remove from DOM safely
            setTimeout(() => {
                alert.remove();
            }, 300);

        }, HIDE_AFTER);

    });

});