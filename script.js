document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutPrompt = document.getElementById("logoutPrompt");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    // Show logout confirmation
    if (logoutBtn && logoutPrompt) {
        logoutBtn.addEventListener("click", function (event) {
            event.preventDefault();
            logoutPrompt.classList.add("active");
        });
    }

    // Cancel logout
    if (cancelLogout && logoutPrompt) {
        cancelLogout.addEventListener("click", function () {
            logoutPrompt.classList.remove("active");
        });
    }

    // Confirm logout
    if (confirmLogout) {
        confirmLogout.addEventListener("click", function () {
            window.location.href = "login.html";
        });
    }

    // Close when clicking outside the modal
    if (logoutPrompt) {
        logoutPrompt.addEventListener("click", function (event) {
            if (event.target === logoutPrompt) {
                logoutPrompt.classList.remove("active");
            }
        });
    }

});