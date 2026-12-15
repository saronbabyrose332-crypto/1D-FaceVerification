
document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    const newConcernBtn = document.getElementById("newConcernBtn");
    const newConcernModal = document.getElementById("newConcernModal");
    const closeConcernBtn = document.getElementById("closeConcernBtn");
    const cancelConcernBtn = document.getElementById("cancelConcernBtn");
    const concernForm = document.getElementById("concernForm");

    const detailsModal = document.getElementById("detailsModal");
    const closeDetailsBtn = document.getElementById("closeDetailsBtn");

    const messagesList = document.getElementById("messagesList");
    const emptyState = document.getElementById("emptyState");
    const notificationBtn = document.getElementById("notificationBtn");

    // MODAL FUNCTIONS
    function openModal(modal) {
        if (!modal) return;

        modal.classList.add("show");
        modal.style.display = "flex";
        modal.style.visibility = "visible";
        modal.style.opacity = "1";
        modal.style.pointerEvents = "auto";
        modal.setAttribute("aria-hidden", "false");
    }

    function closeModal(modal) {
        if (!modal) return;

        modal.classList.remove("show");
        modal.style.display = "none";
        modal.style.visibility = "hidden";
        modal.style.opacity = "0";
        modal.style.pointerEvents = "none";
        modal.setAttribute("aria-hidden", "true");
    }

    // HIDE MODALS INITIALLY
    closeModal(logoutModal);
    closeModal(newConcernModal);
    closeModal(detailsModal);

    // LOGOUT
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (event) {
            event.preventDefault();
            openModal(logoutModal);
        });
    }

    if (cancelLogout) {
        cancelLogout.addEventListener("click", function (event) {
            event.preventDefault();
            closeModal(logoutModal);
        });
    }

    if (confirmLogout) {
        confirmLogout.addEventListener("click", function () {
            window.location.href = "index.html";
        });
    }

    // NEW CONCERN
    if (newConcernBtn) {
        newConcernBtn.addEventListener("click", function () {
            openModal(newConcernModal);
        });
    }

    if (closeConcernBtn) {
        closeConcernBtn.addEventListener("click", function () {
            closeModal(newConcernModal);
        });
    }

    if (cancelConcernBtn) {
        cancelConcernBtn.addEventListener("click", function () {
            closeModal(newConcernModal);
        });
    }

    // SUBMIT CONCERN
    if (concernForm) {
        concernForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const category = document.getElementById("category").value;
            const subject = document.getElementById("subject").value.trim();
            const message = document.getElementById("message").value.trim();

            if (!subject || !message) {
                alert("Please complete all fields.");
                return;
            }

            const card = document.createElement("div");
            card.className = "message-card";

            const button = document.createElement("button");
            button.type = "button";
            button.className = "message-item";

            button.dataset.category = category;
            button.dataset.subject = subject;
            button.dataset.message = message;

            const subjectSpan = document.createElement("span");
            subjectSpan.className = "message-subject";
            subjectSpan.textContent = subject;

            const statusSpan = document.createElement("span");
            statusSpan.className = "status-badge pending";
            statusSpan.textContent = "● Pending";

            button.appendChild(subjectSpan);
            button.appendChild(statusSpan);
            card.appendChild(button);

            messagesList.appendChild(card);

            concernForm.reset();
            closeModal(newConcernModal);
            updateEmptyState();

            alert("Concern submitted successfully!");
        });
    }

    // VIEW CONCERN DETAILS
    if (messagesList) {
        messagesList.addEventListener("click", function (event) {
            const button = event.target.closest(".message-item");

            if (!button) return;

            document.getElementById("detailCategory").textContent =
                button.dataset.category || "";

            document.getElementById("detailSubject").textContent =
                button.dataset.subject || "";

            document.getElementById("detailMessage").textContent =
                button.dataset.message || "";

            openModal(detailsModal);
        });
    }

    if (closeDetailsBtn) {
        closeDetailsBtn.addEventListener("click", function () {
            closeModal(detailsModal);
        });
    }

    // CLOSE MODALS BY CLICKING OVERLAY
    [logoutModal, newConcernModal, detailsModal].forEach(function (modal) {
        if (!modal) return;

        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });

    // ESCAPE KEY
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeModal(logoutModal);
            closeModal(newConcernModal);
            closeModal(detailsModal);
        }
    });

    // NOTIFICATION BUTTON
    if (notificationBtn) {
        notificationBtn.addEventListener("click", function () {
            alert("You have no new notifications.");
        });
    }

    // EMPTY STATE
    function updateEmptyState() {
        if (!messagesList || !emptyState) return;

        const cards = messagesList.querySelectorAll(".message-card");

        if (cards.length === 0) {
            emptyState.classList.remove("hidden");
        } else {
            emptyState.classList.add("hidden");
        }
    }

    updateEmptyState();

});
