
document.addEventListener("DOMContentLoaded", function () {

    const newConcernModal = document.getElementById("newConcernModal");
    const detailsModal = document.getElementById("detailsModal");

    const concernForm = document.getElementById("concernForm");
    const concernList = document.getElementById("concernList");
    const emptyState = document.getElementById("emptyState");
    const toast = document.getElementById("toast");

    let concernNumber = 1;

    // EMPTY CONCERN LIST - REMOVED DEMO 001
    let concerns = [];

    // SHOW NOTIFICATION
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(function () {
            toast.classList.remove("show");
        }, 2500);
    }

    // OPEN MODAL
    function openModal(modal) {
        modal.hidden = false;
        modal.classList.add("show");
    }

    // CLOSE MODAL
    function closeModal(modal) {
        modal.classList.remove("show");
        modal.hidden = true;
    }

    // NEW CONCERN BUTTON
    document.getElementById("newConcernBtn").addEventListener("click", function () {
        openModal(newConcernModal);
    });

    document.getElementById("emptyNewConcern").addEventListener("click", function () {
        openModal(newConcernModal);
    });

    // CLOSE BUTTONS
    document.getElementById("closeNewModal").addEventListener("click", function () {
        closeModal(newConcernModal);
    });

    document.getElementById("closeDetailsModal").addEventListener("click", function () {
        closeModal(detailsModal);
    });

    document.getElementById("detailsDoneBtn").addEventListener("click", function () {
        closeModal(detailsModal);
    });

    // CLICK OUTSIDE TO CLOSE
    [newConcernModal, detailsModal].forEach(function (modal) {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });

    // ESCAPE KEY
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeModal(newConcernModal);
            closeModal(detailsModal);
        }
    });

    // SHOW CONCERN DETAILS
    function showConcernDetails(concern) {

        document.getElementById("detailsSubject").textContent = concern.subject;
        document.getElementById("detailsId").textContent = concern.id;
        document.getElementById("detailsCategory").textContent = concern.category;
        document.getElementById("detailsMessage").textContent = concern.message;
        document.getElementById("detailsDate").textContent = concern.date;

        openModal(detailsModal);
    }

    // DISPLAY CONCERNS
    function renderConcerns() {

        concernList.innerHTML = "";

        if (concerns.length === 0) {
            emptyState.hidden = false;
            concernList.hidden = true;
            return;
        }

        emptyState.hidden = true;
        concernList.hidden = false;

        concerns.forEach(function (concern) {

            const card = document.createElement("div");
            card.className = "concern-card";

            const button = document.createElement("button");
            button.type = "button";
            button.className = "concern-open";

            const title = document.createElement("span");
            title.className = "concern-title";
            title.textContent = concern.subject + " - " + concern.id;

            const status = document.createElement("span");
            status.className = "pending-status";
            status.textContent = "● " + concern.status;

            button.appendChild(title);
            button.appendChild(status);

            button.addEventListener("click", function () {
                showConcernDetails(concern);
            });

            card.appendChild(button);
            concernList.appendChild(card);

        });
    }

    // SUBMIT CONCERN
    concernForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const category = document.getElementById("concernCategory").value;
        const subject = document.getElementById("concernSubject").value.trim();
        const message = document.getElementById("concernMessage").value.trim();

        if (!category || !subject || !message) {
            showToast("Please complete all fields.");
            return;
        }

        const newConcern = {
            id: String(concernNumber).padStart(3, "0"),
            subject: subject,
            category: category,
            message: message,
            date: new Date().toLocaleString(),
            status: "Pending"
        };

        concernNumber++;

        concerns.unshift(newConcern);

        renderConcerns();

        concernForm.reset();

        document.getElementById("concernCategory").value = "Attendance";

        closeModal(newConcernModal);

        showToast("Concern submitted successfully!");

    });

    // SIDEBAR ITEMS WITHOUT HTML FILES
    document.querySelectorAll(".unavailable").forEach(function (button) {

        button.addEventListener("click", function () {
            showToast(button.dataset.page + " page is not available yet.");
        });

    });

    // NOTIFICATION BUTTON
    document.getElementById("notificationBtn").addEventListener("click", function () {
        showToast("No new notifications.");
    });

    // LOGOUT
    document.getElementById("logoutBtn").addEventListener("click", function () {

        const confirmLogout = confirm("Are you sure you want to log out?");

        if (confirmLogout) {
            window.location.href = "login.html";
        }

    });

    // INITIAL PAGE DISPLAY
    renderConcerns();

});
