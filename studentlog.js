
const role = document.getElementById("role");
const idLabel = document.getElementById("idLabel");
const loginId = document.getElementById("loginId");
const instructorField = document.getElementById("instructorField");
const instructorCode = document.getElementById("instructorCode");
const registerArea = document.getElementById("registerArea");
const message = document.getElementById("message");

const labels = {
    student: "Student ID or Email",
    parent: "Parent Email",
    teacher: "Instructor Email",
    admin: "Administrator Email"
};

function updateRole() {
    const selected = role.value;

    idLabel.textContent = labels[selected];
    loginId.placeholder = "Enter " + labels[selected];

    instructorField.classList.toggle("hidden", selected !== "teacher");
    instructorCode.required = selected === "teacher";

    if (selected === "admin") {
        registerArea.innerHTML =
            "<p>Administrator accounts are created by an authorized administrator.</p>";
    } else {
        registerArea.innerHTML = `
            <p>Don't have an account?</p>
            <a href="register.html?role=${selected}">
                Create New Account
            </a>
        `;
    }

    message.textContent = "";
}

role.addEventListener("change", updateRole);

const params = new URLSearchParams(window.location.search);
const requestedRole = params.get("role");

if (requestedRole && labels[requestedRole]) {
    role.value = requestedRole;
}

updateRole();

document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();
    message.textContent = "Backend connection is still needed for login.";
});
