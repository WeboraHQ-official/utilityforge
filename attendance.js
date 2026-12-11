const calculateBtn = document.getElementById("calculateBtn");

calculateBtn.addEventListener("click", function () {

    const total = Number(
        document.getElementById("totalClasses").value
    );

    const attended = Number(
        document.getElementById("attendedClasses").value
    );

    const target = Number(
        document.getElementById("targetAttendance").value
    );

    const result = document.getElementById("result");

    // Validate inputs

    if (
        !Number.isInteger(total) ||
        !Number.isInteger(attended) ||
        total <= 0 ||
        attended < 0 ||
        attended > total ||
        !Number.isFinite(target) ||
        target <= 0 ||
        target > 100
    ) {
        alert("Please enter valid attendance details.");
        result.hidden = true;
        return;
    }

    // Current attendance

    const percentage = (attended / total) * 100;

    // Classes required to reach target

    const required = Math.max(
        0,
        Math.ceil(
            (target * total - 100 * attended) /
            (100 - target)
        )
    );

    // Maximum classes that can be missed
    // while maintaining target attendance

    const safeBunks = Math.max(
        0,
        Math.floor(
            (100 * attended / target) - total
        )
    );

    // Display results

    document.getElementById("currentPercentage")
        .textContent = percentage.toFixed(2) + "%";

    document.getElementById("requiredClasses")
        .textContent = required;

    document.getElementById("safeBunks")
        .textContent = safeBunks;

    const status = document.getElementById("attendanceStatus");

    if (percentage >= target) {
        status.textContent = "Target achieved ✓";
        status.style.color = "#4ade80";
    } else {
        status.textContent = "Below target";
        status.style.color = "#f87171";
    }

    document.getElementById("resultMessage")
        .textContent =
        required > 0
        ? `Attend the next ${required} consecutive classes to reach your target.`
        : "You have already achieved your target attendance.";

    result.hidden = false;

});
