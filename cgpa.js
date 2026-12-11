
// UtilityForge - CGPA & SGPA Calculator

const subjectContainer =
    document.getElementById("subjectContainer");

const addSubjectBtn =
    document.getElementById("addSubjectBtn");

const calculateBtn =
    document.getElementById("calculateCGPA");


// Function to create a subject row

function addSubject() {

    const row = document.createElement("div");

    row.className = "subject-row";

    row.innerHTML = `
        <input type="text"
               class="subject-name"
               placeholder="Subject name"
               aria-label="Subject name">

        <input type="number"
               class="subject-credit"
               placeholder="Credits"
               min="0.01"
               step="any"
               aria-label="Subject credits">

        <input type="number"
               class="subject-grade"
               placeholder="Grade"
               min="0"
               step="any"
               aria-label="Grade points">

        <button type="button"
                class="remove-subject-btn"
                aria-label="Remove subject">
            ×
        </button>
    `;

    // Remove subject button

    row.querySelector(".remove-subject-btn")
        .addEventListener("click", function () {

            row.remove();

        });

    subjectContainer.appendChild(row);

}


// Add initial subject rows

for (let i = 0; i < 3; i++) {

    addSubject();

}


// Add new subject

addSubjectBtn.addEventListener("click", function () {

    addSubject();

});


// Calculate GPA

calculateBtn.addEventListener("click", function () {

    const rows =
        document.querySelectorAll(".subject-row");

    const maxGrade = Number(
        document.getElementById("gradeScale").value
    );

    if (
        !Number.isFinite(maxGrade) ||
        maxGrade <= 0 ||
        maxGrade > 100
    ) {

        alert("Please enter a valid maximum grade point.");
        return;

    }

    if (rows.length === 0) {

        alert("Please add at least one subject.");
        return;

    }

    let totalCredits = 0;
    let weightedPoints = 0;

    for (const row of rows) {

        const name = row.querySelector(".subject-name")
            .value.trim();

        const creditInput =
            row.querySelector(".subject-credit").value.trim();

        const gradeInput =
            row.querySelector(".subject-grade").value.trim();

        const credit = Number(creditInput);
        const grade = Number(gradeInput);

        // Validate subject details

        if (
            name === "" ||
            creditInput === "" ||
            gradeInput === "" ||
            !Number.isFinite(credit) ||
            !Number.isFinite(grade) ||
            credit <= 0 ||
            grade < 0 ||
            grade > maxGrade
        ) {

            alert(
                "Please enter a subject name, valid credits and valid grade points for every subject."
            );

            return;

        }

        totalCredits += credit;

        weightedPoints += credit * grade;

    }

    // Calculate weighted GPA

    const gpa = weightedPoints / totalCredits;

    // Display results

    document.getElementById("gpaAnswer")
        .textContent = gpa.toFixed(2);

    document.getElementById("totalCredits")
        .textContent = Number(totalCredits.toFixed(4))
            .toString();

    document.getElementById("weightedPoints")
        .textContent = Number(weightedPoints.toFixed(4))
            .toString();

    document.getElementById("gpaMessage")
        .textContent =
        "Your calculated grade point average is " +
        gpa.toFixed(2) + ".";

    document.getElementById("cgpaResult").hidden = false;

});
