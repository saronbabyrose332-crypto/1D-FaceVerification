
document.addEventListener("DOMContentLoaded", function () {

    const registrationForm =
        document.getElementById("registrationForm");

    const password =
        document.getElementById("password");

    const confirmPassword =
        document.getElementById("confirmPassword");

    const formMessage =
        document.getElementById("formMessage");


    registrationForm.addEventListener("submit", function (event) {

        event.preventDefault();

        // CHECK IF PASSWORDS MATCH
        if (password.value !== confirmPassword.value) {

            formMessage.textContent =
                "Passwords do not match. Please try again.";

            formMessage.style.color = "#dc2626";

            confirmPassword.focus();

            return;
        }

        // CHECK PASSWORD LENGTH
        if (password.value.length < 8) {

            formMessage.textContent =
                "Password must contain at least 8 characters.";

            formMessage.style.color = "#dc2626";

            password.focus();

            return;
        }

        // PROTOTYPE MESSAGE
        formMessage.textContent =
            "Registration form validated successfully!";

        formMessage.style.color = "#15803d";

        alert(
            "Your registration form is valid!\n\n" +
            "This is an interactive prototype. " +
            "No account has been saved."
        );

    });

});
