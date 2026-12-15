
document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");

    const closeLogoutModal = document.getElementById("closeLogoutModal");
    const stayLoggedIn = document.getElementById("stayLoggedIn");
    const confirmLogout = document.getElementById("confirmLogout");

    // OPEN LOGOUT MODAL
    logoutBtn.addEventListener("click", function () {
        logoutModal.classList.add("show");
    });

    // CLOSE BUTTON
    closeLogoutModal.addEventListener("click", function () {
        logoutModal.classList.remove("show");
    });

    // STAY HERE
    stayLoggedIn.addEventListener("click", function () {
        logoutModal.classList.remove("show");
    });

    // CONFIRM LOGOUT
    confirmLogout.addEventListener("click", function () {

        // Redirect to the OMSU landing page
        window.location.href = "landingpage.html";

    });

    // CLICK OUTSIDE MODAL
    logoutModal.addEventListener("click", function (event) {

        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }

    });

    // ESCAPE KEY
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            logoutModal.classList.remove("show");
        }

    });

});
