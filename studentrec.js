
"use strict";

// ========================================
// OMSU STUDENT RECORDS SYSTEM
// ========================================


// SAMPLE STUDENT RECORDS

const defaultStudents = [

    {
        id: "2024-00102",
        firstName: "Maria Angela",
        middleName: "",
        lastName: "Santos",
        birthDate: "",
        age: "",
        gender: "Female",
        email: "maria@example.com",
        contact: "09123456789",
        address: "Mamburao, Occidental Mindoro",
        course: "BS Information Technology",
        yearLevel: "1st Year",
        section: "BSIT 1A",
        status: "Active"
    },

    {
        id: "2024-00106",
        firstName: "Joshua M.",
        middleName: "",
        lastName: "Reyes",
        birthDate: "",
        age: "",
        gender: "Male",
        email: "joshua@example.com",
        contact: "09123456780",
        address: "Mamburao, Occidental Mindoro",
        course: "BS Information Technology",
        yearLevel: "1st Year",
        section: "BSIT 1D",
        status: "Active"
    },

    {
        id: "2024-00101",
        firstName: "Nicole Anne",
        middleName: "",
        lastName: "Flores",
        birthDate: "",
        age: "",
        gender: "Female",
        email: "nicole@example.com",
        contact: "09123456781",
        address: "Mamburao, Occidental Mindoro",
        course: "BS Information Technology",
        yearLevel: "1st Year",
        section: "BSIT 1C",
        status: "Active"
    },

    {
        id: "2024-00108",
        firstName: "Francis B.",
        middleName: "",
        lastName: "Mendoza",
        birthDate: "",
        age: "",
        gender: "Male",
        email: "francis@example.com",
        contact: "09123456782",
        address: "Mamburao, Occidental Mindoro",
        course: "BS Information Technology",
        yearLevel: "1st Year",
        section: "BSIT 1D",
        status: "Active"
    },

    {
        id: "2024-00215",
        firstName: "Samantha",
        middleName: "",
        lastName: "Cruz",
        birthDate: "",
        age: "",
        gender: "Female",
        email: "samantha@example.com",
        contact: "09123456783",
        address: "Mamburao, Occidental Mindoro",
        course: "BS Information Technology",
        yearLevel: "1st Year",
        section: "BSIT 1C",
        status: "Active"
    },

    {
        id: "2024-00122",
        firstName: "John Carlo",
        middleName: "",
        lastName: "Lim",
        birthDate: "",
        age: "",
        gender: "Male",
        email: "john@example.com",
        contact: "09123456784",
        address: "Mamburao, Occidental Mindoro",
        course: "BS Information Technology",
        yearLevel: "1st Year",
        section: "BSIT 1A",
        status: "Active"
    }

];


// NEW STORAGE KEY

const STORAGE_KEY = "omsuStudentRecords_v2";


// ========================================
// INITIALIZE SYSTEM
// ========================================

document.addEventListener("DOMContentLoaded", function () {


    // GET ELEMENTS

    const addButton =
        document.getElementById("addNewButton");

    const accountModal =
        document.getElementById("accountModal");

    const closeButton =
        document.getElementById("closeModal");

    const accountForm =
        document.getElementById("accountForm");

    const studentTable =
        document.getElementById("studentTable");

    const searchInput =
        document.getElementById("searchInput");

    const statusFilter =
        document.getElementById("statusFilter");

    const formMessage =
        document.getElementById("formMessage");

    const emptyMessage =
        document.getElementById("emptyMessage");

    const birthDateInput =
        document.getElementById("birthDate");

    const ageInput =
        document.getElementById("age");

    const viewModal =
        document.getElementById("viewModal");

    const closeViewButton =
        document.getElementById("closeViewModal");

    const viewContent =
        document.getElementById("viewRecordContent");


    // CHECK REQUIRED HTML ELEMENTS

    const requiredElements = [
        addButton,
        accountModal,
        closeButton,
        accountForm,
        studentTable,
        searchInput,
        statusFilter,
        formMessage
    ];

    if (requiredElements.some(element => !element)) {

        console.error(
            "Some HTML elements are missing. Check studentrec.html."
        );

        return;

    }


    // LOAD STUDENT DATA

    let students = [...defaultStudents];

    try {

        const savedRecords =
            localStorage.getItem(STORAGE_KEY);

        if (savedRecords !== null) {

            const parsed = JSON.parse(savedRecords);

            if (Array.isArray(parsed)) {
                students = parsed;
            }

        }

    } catch (error) {

        console.error("Record loading error:", error);

    }


    // SAVE STUDENT DATA

    function saveStudents() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(students)
            );

            return true;

        } catch (error) {

            console.error("Save error:", error);

            alert("Unable to save the student records.");

            return false;

        }

    }


    // ========================================
    // OPEN MODAL
    // ========================================

    window.openAccountModal = function () {

        accountForm.reset();

        formMessage.textContent = "";

        ageInput.value = "";

        accountModal.classList.add("show");

        document.body.style.overflow = "hidden";

    };


    // CONNECT ADD NEW BUTTON

    addButton.addEventListener("click", function (event) {

        event.preventDefault();

        window.openAccountModal();

    });


    // ========================================
    // CLOSE MODAL
    // ========================================

    window.closeAccountModal = function () {

        accountModal.classList.remove("show");

        accountForm.reset();

        formMessage.textContent = "";

        ageInput.value = "";

        document.body.style.overflow = "";

    };


    closeButton.addEventListener("click", function () {

        window.closeAccountModal();

    });


    // CLOSE WHEN CLICKING OUTSIDE

    accountModal.addEventListener("click", function (event) {

        if (event.target === accountModal) {

            window.closeAccountModal();

        }

    });


    // ========================================
    // AGE CALCULATION
    // ========================================

    birthDateInput.max =
        new Date().toISOString().split("T")[0];


    birthDateInput.addEventListener("change", function () {

        if (!this.value) {

            ageInput.value = "";

            return;

        }

        const birthday =
            new Date(this.value + "T00:00:00");

        const today = new Date();

        if (birthday > today) {

            ageInput.value = "";

            formMessage.textContent =
                "Date of birth cannot be in the future.";

            return;

        }

        let age =
            today.getFullYear() - birthday.getFullYear();

        const monthDifference =
            today.getMonth() - birthday.getMonth();

        if (
            monthDifference < 0 ||
            (
                monthDifference === 0 &&
                today.getDate() < birthday.getDate()
            )
        ) {

            age--;

        }

        ageInput.value = age;

        formMessage.textContent = "";

    });


    // GET FULL NAME

    function getFullName(student) {

        return [
            student.firstName,
            student.middleName,
            student.lastName
        ]
        .filter(Boolean)
        .join(" ");

    }


    // ========================================
    // DISPLAY STUDENT RECORDS
    // ========================================

    function renderStudents() {

        studentTable.innerHTML = "";

        const keyword =
            searchInput.value.toLowerCase().trim();

        const selectedStatus =
            statusFilter.value;


        const filteredStudents =
            students.filter(function (student) {

                const fullName = getFullName(student);

                const searchableText = [

                    student.id,
                    fullName,
                    student.course,
                    student.yearLevel,
                    student.section,
                    student.status

                ].join(" ").toLowerCase();


                const matchSearch =
                    searchableText.includes(keyword);

                const matchStatus =
                    selectedStatus === "All" ||
                    student.status === selectedStatus;

                return matchSearch && matchStatus;

            });


        // CREATE TABLE ROWS

        filteredStudents.forEach(function (student) {

            const row =
                document.createElement("tr");

            const name = getFullName(student);

            const yearSection =
                `${student.yearLevel} - ${student.section}`;


            // BASIC INFORMATION

            const values = [
                student.id,
                name,
                student.course,
                yearSection
            ];


            values.forEach(function (value) {

                const cell =
                    document.createElement("td");

                cell.textContent = value || "—";

                row.appendChild(cell);

            });


            // ACCOUNT STATUS

            const statusCell =
                document.createElement("td");

            const statusBadge =
                document.createElement("span");

            statusBadge.className =
                "account-status " +
                student.status.toLowerCase();

            statusBadge.textContent =
                "● " + student.status;

            statusCell.appendChild(statusBadge);

            row.appendChild(statusCell);


            // VIEW RECORD BUTTON

            const actionCell =
                document.createElement("td");

            const viewButton =
                document.createElement("button");

            viewButton.type = "button";

            viewButton.className = "view-button";

            viewButton.textContent = "View record";

            viewButton.addEventListener("click", function () {

                showStudentDetails(student);

            });

            actionCell.appendChild(viewButton);

            row.appendChild(actionCell);


            // ADD TO TABLE

            studentTable.appendChild(row);

        });


        // EMPTY MESSAGE

        emptyMessage.style.display =
            filteredStudents.length === 0
                ? "block"
                : "none";

    }


    // ========================================
    // SAVE NEW ACCOUNT
    // ========================================

    accountForm.addEventListener("submit", function (event) {

        event.preventDefault();

        formMessage.textContent = "";


        // GET ALL INFORMATION

        const newStudent = {

            id: document.getElementById("studentId")
                .value.trim(),

            firstName: document.getElementById("firstName")
                .value.trim(),

            middleName: document.getElementById("middleName")
                .value.trim(),

            lastName: document.getElementById("lastName")
                .value.trim(),

            birthDate: birthDateInput.value,

            age: ageInput.value,

            gender: document.getElementById("gender")
                .value,

            email: document.getElementById("email")
                .value.trim(),

            contact: document.getElementById("contact")
                .value.trim(),

            address: document.getElementById("address")
                .value.trim(),

            course: document.getElementById("course")
                .value,

            yearLevel: document.getElementById("yearLevel")
                .value,

            section: document.getElementById("section")
                .value.trim(),

            status: document.getElementById("accountStatus")
                .value

        };


        // VALIDATE FORM

        if (!accountForm.checkValidity()) {

            accountForm.reportValidity();

            return;

        }


        // CHECK AGE

        if (
            newStudent.age === "" ||
            Number(newStudent.age) < 0
        ) {

            formMessage.textContent =
                "Please enter a valid date of birth.";

            return;

        }


        // CHECK DUPLICATE STUDENT ID

        const duplicateID =
            students.some(function (student) {

                return student.id.toLowerCase() ===
                    newStudent.id.toLowerCase();

            });


        if (duplicateID) {

            formMessage.textContent =
                "Student ID already exists.";

            document.getElementById("studentId").focus();

            return;

        }


        // CHECK DUPLICATE EMAIL

        const duplicateEmail =
            students.some(function (student) {

                return student.email.toLowerCase() ===
                    newStudent.email.toLowerCase();

            });


        if (duplicateEmail) {

            formMessage.textContent =
                "Email address already exists.";

            document.getElementById("email").focus();

            return;

        }


        // ADD NEW STUDENT

        students.unshift(newStudent);


        // SAVE RECORDS

        const saved = saveStudents();

        if (!saved) {

            students.shift();

            return;

        }


        // REFRESH TABLE

        searchInput.value = "";

        statusFilter.value = "All";

        renderStudents();


        // CLOSE MODAL

        window.closeAccountModal();

        alert("Student account saved successfully!");

    });


    // ========================================
    // SEARCH STUDENTS
    // ========================================

    searchInput.addEventListener("input", function () {

        renderStudents();

    });


    // ========================================
    // FILTER STUDENTS
    // ========================================

    statusFilter.addEventListener("change", function () {

        renderStudents();

    });


    // ========================================
    // VIEW COMPLETE STUDENT INFORMATION
    // ========================================

    function showStudentDetails(student) {

        viewContent.innerHTML = "";


        const details = [

            ["Student ID", student.id],
            ["First Name", student.firstName],
            ["Middle Name", student.middleName || "Not provided"],
            ["Last Name", student.lastName],
            ["Date of Birth", student.birthDate],
            ["Age", student.age],
            ["Gender", student.gender],
            ["Email Address", student.email],
            ["Contact Number", student.contact],
            ["Complete Address", student.address],
            ["Program / Course", student.course],
            ["Year Level", student.yearLevel],
            ["Section", student.section],
            ["Account Status", student.status]

        ];


        details.forEach(function (detail) {

            const item =
                document.createElement("div");

            item.className = "detail-item";


            if (detail[0] === "Complete Address") {

                item.classList.add("full-width");

            }


            const label =
                document.createElement("strong");

            label.textContent = detail[0];


            const value =
                document.createElement("span");

            value.textContent = detail[1] || "—";


            item.appendChild(label);

            item.appendChild(value);

            viewContent.appendChild(item);

        });


        viewModal.classList.add("show");

        document.body.style.overflow = "hidden";

    }


    // CLOSE VIEW MODAL

    window.closeViewModal = function () {

        viewModal.classList.remove("show");

        document.body.style.overflow = "";

    };


    // CLOSE VIEW BUTTON

    document.getElementById("closeViewModal")
        .addEventListener("click", function () {

            window.closeViewModal();

        });


    // CLOSE VIEW MODAL OUTSIDE

    viewModal.addEventListener("click", function (event) {

        if (event.target === viewModal) {

            window.closeViewModal();

        }

    });


    // ESCAPE KEY

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            window.closeAccountModal();

            window.closeViewModal();

        }

    });


    // NOTIFICATIONS

    document.getElementById("notificationButton")
        .addEventListener("click", function () {

            alert("No new notifications.");

        });


    // INITIALIZE TABLE

    renderStudents();

});
