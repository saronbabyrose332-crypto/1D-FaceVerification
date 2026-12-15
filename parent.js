
document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");
    const menuToggle = document.getElementById("menuToggle");
    const closeSidebar = document.getElementById("closeSidebar");
    const pageHeading = document.getElementById("pageHeading");

    const navLinks = document.querySelectorAll(".nav-link[data-page]");
    const pages = document.querySelectorAll(".page");
    const goButtons = document.querySelectorAll("[data-go]");

    const pageNames = {
        dashboard: "Dashboard",
        attendance: "Attendance Records",
        schedule: "Class Schedule",
        verification: "Face Verification",
        notifications: "Notifications",
        messages: "Messages",
        profile: "My Profile",
        settings: "Settings"
    };

    function openPage(pageId) {

        if (!pageNames[pageId]) {
            pageId = "dashboard";
        }

        pages.forEach(function (page) {
            page.classList.remove("active");
        });

        const selectedPage = document.getElementById(pageId);

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        navLinks.forEach(function (link) {
            link.classList.toggle(
                "active",
                link.dataset.page === pageId
            );
        });

        pageHeading.textContent = pageNames[pageId];

        if (window.location.hash !== "#" + pageId) {
            history.pushState(null, "", "#" + pageId);
        }

        closeMobileMenu();
    }

    function closeMobileMenu() {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
    }

    navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            openPage(this.dataset.page);
        });
    });

    goButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            openPage(this.dataset.go);
        });
    });

    menuToggle.addEventListener("click", function () {
        sidebar.classList.add("open");
        overlay.classList.add("show");
    });

    closeSidebar.addEventListener("click", closeMobileMenu);
    overlay.addEventListener("click", closeMobileMenu);

    window.addEventListener("popstate", function () {
        const pageId = window.location.hash.substring(1) || "dashboard";
        openPageWithoutHistory(pageId);
    });

    function openPageWithoutHistory(pageId) {

        if (!pageNames[pageId]) {
            pageId = "dashboard";
        }

        pages.forEach(function (page) {
            page.classList.remove("active");
        });

        document.getElementById(pageId).classList.add("active");

        navLinks.forEach(function (link) {
            link.classList.toggle(
                "active",
                link.dataset.page === pageId
            );
        });

        pageHeading.textContent = pageNames[pageId];
    }

    // Date display
    const todayDate = document.getElementById("todayDate");

    if (todayDate) {
        todayDate.textContent = new Date().toLocaleDateString("en-PH", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }

    // Logout
    function logout() {
        if (confirm("Are you sure you want to logout?")) {
            window.location.href = "login.html";
        }
    }

    document.getElementById("logoutBtn").addEventListener("click", logout);
    document.getElementById("settingsLogout").addEventListener("click", logout);

    // Attendance filter reset
    const clearFilters = document.getElementById("clearFilters");

    if (clearFilters) {
        clearFilters.addEventListener("click", function () {
            document.getElementById("attendanceDate").value = "";
            document.getElementById("attendanceType").value = "";
        });
    }

    // Initial page
    const initialPage = window.location.hash.substring(1) || "dashboard";
    openPageWithoutHistory(initialPage);

});
