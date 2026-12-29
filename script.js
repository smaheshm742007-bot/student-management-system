
const studentForm = document.getElementById("student-form");
const themeButton = document.getElementById("theme-btn");
const printButton = document.getElementById("print-btn");
const studentName = document.getElementById("student-name");
const studentDepartment = document.getElementById("student-department");
const studentYear = document.getElementById("student-year");
const studentContainer = document.getElementById("student-container");

const searchInput = document.getElementById("search");
const departmentFilter = document.getElementById("department-filter");
const sortStudents = document.getElementById("sort-students");

const exportButton = document.getElementById("export-btn");
const importFile = document.getElementById("import-file");
const importButton = document.getElementById("import-btn");

let students = JSON.parse(localStorage.getItem("students")) || [];
let editStudentId = null;

// Save Students
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Update Dashboard
function updateDashboard() {
    document.getElementById("total-students").textContent = students.length;

    const departments = new Set(
        students.map(student => student.department.toLowerCase())
    );

    document.getElementById("total-departments").textContent = departments.size;

    const years = new Set(
        students.map(student => student.year.toLowerCase())
    );

    document.getElementById("total-years").textContent = years.size;

    const departmentCount = {};

    students.forEach(function (student) {
        departmentCount[student.department] =
            (departmentCount[student.department] || 0) + 1;
    });

    const departmentContainer = document.getElementById("department-count");
    departmentContainer.innerHTML = "";

    for (const department in departmentCount) {
        const card = document.createElement("div");
        card.className = "department-card";

        const heading = document.createElement("h3");
        heading.textContent = department;

        const count = document.createElement("span");
        count.textContent = departmentCount[department];

        card.appendChild(heading);
        card.appendChild(count);
        departmentContainer.appendChild(card);
    }
}

// Add or Update Student
studentForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = studentName.value.trim();
    const department = studentDepartment.value.trim();
    const year = studentYear.value.trim();

    if (editStudentId === null) {
        students.push({
            id: Date.now(),
            name,
            department,
            year
        });
    } else {
        const student = students.find(item => item.id === editStudentId);

        if (student) {
            student.name = name;
            student.department = department;
            student.year = year;
        }

        editStudentId = null;
    }

    saveStudents();
    studentForm.reset();
    studentForm.querySelector("button").textContent = "Add Student";

    displayStudents(getFilteredStudents());
});

// Display Students
function displayStudents(studentList) {
    studentContainer.innerHTML = "";

    if (studentList.length === 0) {
        studentContainer.innerHTML = "<p>No students found.</p>";
    } else {
        studentList.forEach(function (student) {
            const card = document.createElement("div");
            card.className = "student-card";

            const heading = document.createElement("h3");
            heading.textContent = student.name;

            const department = document.createElement("p");
            department.textContent = "Department: " + student.department;

            const year = document.createElement("p");
            year.textContent = "Year: " + student.year;

            // View Details Button
            const viewButton = document.createElement("button");
            viewButton.textContent = "View Details";

            viewButton.addEventListener("click", function () {
                viewStudentDetails(student.id);
            });

            // Edit Button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";

            editButton.addEventListener("click", function () {
                editStudent(student.id);
            });

            // Delete Button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", function () {
                deleteStudent(student.id);
            });

            card.appendChild(heading);
            card.appendChild(department);
            card.appendChild(year);
            card.appendChild(viewButton);
            card.appendChild(editButton);
            card.appendChild(deleteButton);

            studentContainer.appendChild(card);
        });
    }

    updateDashboard();
}

// View Student Details
function viewStudentDetails(id) {
    const student = students.find(item => item.id === id);

    if (!student) {
        alert("Student not found!");
        return;
    }

    alert(
        "STUDENT DETAILS\n\n" +
        "Student ID: " + student.id + "\n" +
        "Name: " + student.name + "\n" +
        "Department: " + student.department + "\n" +
        "Year: " + student.year
    );
}

// Edit Student
function editStudent(id) {
    const student = students.find(item => item.id === id);

    if (!student) return;

    studentName.value = student.name;
    studentDepartment.value = student.department;
    studentYear.value = student.year;

    editStudentId = id;
    studentForm.querySelector("button").textContent = "Update Student";
}

// Delete Student
function deleteStudent(id) {
    students = students.filter(student => student.id !== id);

    saveStudents();

    if (editStudentId === id) {
        editStudentId = null;
        studentForm.reset();
        studentForm.querySelector("button").textContent = "Add Student";
    }

    displayStudents(getFilteredStudents());
}

// Search, Filter and Sorting
function getFilteredStudents() {
    const searchText = searchInput.value.toLowerCase();
    const selectedDepartment = departmentFilter.value.toLowerCase();
    const selectedSort = sortStudents.value;

    let filteredStudents = students.filter(function (student) {
        const matchesSearch =
            student.name.toLowerCase().includes(searchText) ||
            student.department.toLowerCase().includes(searchText);

        const matchesDepartment =
            selectedDepartment === "all" ||
            student.department.toLowerCase() === selectedDepartment;

        return matchesSearch && matchesDepartment;
    });

    if (selectedSort === "az") {
        filteredStudents.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    if (selectedSort === "za") {
        filteredStudents.sort((a, b) =>
            b.name.localeCompare(a.name)
        );
    }

    return filteredStudents;
}

// Search Event
searchInput.addEventListener("input", function () {
    displayStudents(getFilteredStudents());
});

// Department Filter Event
departmentFilter.addEventListener("change", function () {
    displayStudents(getFilteredStudents());
});

// Sorting Event
sortStudents.addEventListener("change", function () {
    displayStudents(getFilteredStudents());
});

// Export Students
exportButton.addEventListener("click", function () {
    if (students.length === 0) {
        alert("No student data to export!");
        return;
    }

    const headers = ["Name", "Department", "Year"];

    const rows = students.map(function (student) {
        return [student.name, student.department, student.year];
    });

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                '"' + String(value).replace(/"/g, '""') + '"'
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "students.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// Parse CSV Row
function parseCSVLine(line) {
    const values = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const character = line[i];

        if (character === '"') {
            if (insideQuotes && line[i + 1] === '"') {
                value += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (character === "," && !insideQuotes) {
            values.push(value);
            value = "";
        } else {
            value += character;
        }
    }

    values.push(value);
    return values;
}

// Import Students
importButton.addEventListener("click", function () {
    const file = importFile.files[0];

    if (!file) {
        alert("Please select a CSV file!");
        return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
        alert("Please select a CSV file only!");
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        const lines = event.target.result
            .replace(/^\uFEFF/, "")
            .split(/\r?\n/)
            .filter(line => line.trim() !== "");

        if (lines.length < 2) {
            alert("CSV file has no student records!");
            return;
        }

        const headers = parseCSVLine(lines[0])
            .map(header => header.trim().toLowerCase());

        const nameIndex = headers.indexOf("name");
        const departmentIndex = headers.indexOf("department");
        const yearIndex = headers.indexOf("year");

        if (nameIndex === -1 || departmentIndex === -1 || yearIndex === -1) {
            alert("CSV must contain Name, Department and Year columns!");
            return;
        }

        let importedCount = 0;

        lines.slice(1).forEach(function (line) {
            const values = parseCSVLine(line);

            const name = (values[nameIndex] || "").trim();
            const department = (values[departmentIndex] || "").trim();
            const year = (values[yearIndex] || "").trim();

            if (!name || !department || !year) return;

            const alreadyExists = students.some(function (student) {
                return student.name.toLowerCase() === name.toLowerCase() &&
                    student.department.toLowerCase() === department.toLowerCase() &&
                    student.year.toLowerCase() === year.toLowerCase();
            });

            if (!alreadyExists) {
                students.push({
                    id: Date.now() + Math.random(),
                    name,
                    department,
                    year
                });

                importedCount++;
            }
        });

        saveStudents();
        displayStudents(getFilteredStudents());

        importFile.value = "";

        alert(importedCount + " student(s) imported successfully!");
    };

    reader.onerror = function () {
        alert("Unable to read the selected file!");
    };

    reader.readAsText(file);
});

// Load Saved Students
displayStudents(students);
// Print Student List
printButton.addEventListener("click", function () {
    window.print();
});
// Dark Mode Toggle

themeButton.addEventListener("click", function () {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeButton.textContent = "☀️ Light Mode";
        localStorage.setItem("theme", "dark");
    } else {
        themeButton.textContent = "🌙 Dark Mode";
        localStorage.setItem("theme", "light");
    }

});

// Load Saved Theme

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeButton.textContent = "☀️ Light Mode";
}