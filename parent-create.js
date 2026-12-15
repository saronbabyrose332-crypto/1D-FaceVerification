
const registrationForm = document.getElementById("registrationForm");

const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const formMessage = document.getElementById("formMessage");

registrationForm.addEventListener("submit", function (event) {

    event.preventDefault();

    formMessage.textContent = "";
    formMessage.style.color = "";

    if (password.value.length < 8) {
        formMessage.textContent = "Password must be at least 8 characters.";
        formMessage.style.color = "#dc3545";
        password.focus();
        return;
    }

    if (password.value !== confirmPassword.value) {
        formMessage.textContent = "Passwords do not match.";
        formMessage.style.color = "#dc3545";
        confirmPassword.focus();
        return;
    }

    formMessage.textContent =
        "Parent registration form completed. Account creation requires server-side verification.";

    formMessage.style.color = "#1758b8";

});
