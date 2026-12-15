
/* ==========================================
   INSTRUCTOR LOGIN ELEMENTS
========================================== */

const loginForm = document.getElementById("loginForm");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const showPassword = document.getElementById("showPassword");
const forgotPassword = document.getElementById("forgotPassword");

const loginMessage = document.getElementById("loginMessage");


/* ==========================================
   DISPLAY MESSAGE
========================================== */

function displayMessage(message, type = "info") {

    loginMessage.textContent = message;
    loginMessage.className = "login-message " + type;

}


/* ==========================================
   CLEAR MESSAGE
========================================== */

function clearMessage() {

    loginMessage.textContent = "";
    loginMessage.className = "login-message";

}


/* ==========================================
   SHOW / HIDE PASSWORD
========================================== */

showPassword.addEventListener("change", function () {

    passwordInput.type = this.checked ? "text" : "password";

});


/* ==========================================
   CLEAR MESSAGE WHEN INPUT CHANGES
========================================== */

emailInput.addEventListener("input", clearMessage);

passwordInput.addEventListener("input", clearMessage);


/* ==========================================
   FORGOT PASSWORD
========================================== */

forgotPassword.addEventListener("click", function () {

    alert(
        "Forgot Password?\n\n" +
        "Please contact the authorized Administrator " +
        "for Instructor account recovery."
    );

});


/* ==========================================
   INSTRUCTOR LOGIN
========================================== */

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    clearMessage();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {

        displayMessage(
            "Please enter your Instructor ID/email and password.",
            "error"
        );

        return;
    }

    /*
       CONNECT YOUR ACTUAL INSTRUCTOR AUTHENTICATION HERE.

       Do not redirect until the backend verifies that:
       1. The account exists.
       2. The password is correct.
       3. The account role is Instructor.
       4. The account is authorized.

       After successful server-side verification,
       redirect to instructordashboard.html.
    */

    displayMessage(
        "Instructor login is ready. Account verification still needs to be connected.",
        "info"
    );

});


/* ==========================================
   INITIAL SETUP
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    passwordInput.type = "password";
    showPassword.checked = false;

    clearMessage();

});
