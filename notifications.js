
document.addEventListener("DOMContentLoaded", function () {

    // MODALS
    const announcementModal = document.getElementById("announcementModal");
    const profileModal = document.getElementById("profileModal");
    const bellModal = document.getElementById("bellModal");
    const logoutModal = document.getElementById("logoutModal");

    const toast = document.getElementById("toast");

    // OPEN ANNOUNCEMENT
    document.getElementById("announcementButton")
        .addEventListener("click", function () {
            announcementModal.classList.add("show");
        });

    // CLOSE ANNOUNCEMENT
    document.getElementById("closeAnnouncement")
        .addEventListener("click", function () {
            announcementModal.classList.remove("show");
        });

    document.getElementById("announcementOk")
        .addEventListener("click", function () {
            announcementModal.classList.remove("show");
            showToast("Announcement viewed!");
        });

    // OPEN PROFILE
    document.getElementById("profileButton")
        .addEventListener("click", function () {
            profileModal.classList.add("show");
        });

    // CLOSE PROFILE
    document.getElementById("closeProfile")
        .addEventListener("click", function () {
            profileModal.classList.remove("show");
        });

    document.getElementById("profileOk")
        .addEventListener("click", function () {
            profileModal.classList.remove("show");
        });

    // OPEN BELL NOTIFICATIONS
    document.getElementById("bellButton")
        .addEventListener("click", function () {
            bellModal.classList.add("show");
        });

    // CLOSE BELL
    document.getElementById("closeBell")
        .addEventListener("click", function () {
            bellModal.classList.remove("show");
        });

    document.getElementById("bellOk")
        .addEventListener("click", function () {
            bellModal.classList.remove("show");
        });

    // LOGOUT CONFIRMATION
    document.getElementById("logoutButton")
        .addEventListener("click", function () {
            logoutModal.classList.add("show");
        });

    // CANCEL LOGOUT
    document.getElementById("cancelLogout")
        .addEventListener("click", function () {
            logoutModal.classList.remove("show");
        });

    // CONFIRM LOGOUT
    document.getElementById("confirmLogout")
        .addEventListener("click", function () {
            logoutModal.classList.remove("show");

            // Palitan kung iba ang pangalan ng login HTML file mo.
            window.location.href = "login.html";
        });

    // CLOSE MODAL WHEN CLICKING OUTSIDE
    window.addEventListener("click", function (event) {

        if (event.target === announcementModal) {
            announcementModal.classList.remove("show");
        }

        if (event.target === profileModal) {
            profileModal.classList.remove("show");
        }

        if (event.target === bellModal) {
            bellModal.classList.remove("show");
        }

        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }

    });

    // ESCAPE KEY TO CLOSE MODALS
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            announcementModal.classList.remove("show");
            profileModal.classList.remove("show");
            bellModal.classList.remove("show");
            logoutModal.classList.remove("show");
        }

    });

    // TOAST MESSAGE
    function showToast(message) {

        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(function () {
            toast.classList.remove("show");
        }, 2500);

    }

});
