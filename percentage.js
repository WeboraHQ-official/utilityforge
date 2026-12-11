
// UtilityForge - Percentage Calculator

function getNumber(id) {
    const value = document.getElementById(id).value.trim();

    if (value === "") {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
}

function showResult(boxId, answerId, message) {
    document.getElementById(answerId).textContent = message;
    document.getElementById(boxId).hidden = false;
}


// MODE 1: Find X% of Y

document.getElementById("calculate1").addEventListener("click", function () {

    const percentage = getNumber("percent1");
    const number = getNumber("number1");

    if (percentage === null || number === null) {
        alert("Please enter both numbers.");
        return;
    }

    const answer = (percentage / 100) * number;

    showResult(
        "result1",
        "answer1",
        answer.toLocaleString("en-IN", {
            maximumFractionDigits: 4
        })
    );

});


// MODE 2: X is what percentage of Y?

document.getElementById("calculate2").addEventListener("click", function () {

    const x = getNumber("number2");
    const y = getNumber("number3");

    if (x === null || y === null) {
        alert("Please enter both numbers.");
        return;
    }

    if (y === 0) {
        alert("The second number cannot be zero.");
        return;
    }

    const answer = (x / y) * 100;

    showResult(
        "result2",
        "answer2",
        answer.toFixed(2) + "%"
    );

});


// MODE 3: Percentage increase or decrease

document.getElementById("calculate3").addEventListener("click", function () {

    const oldValue = getNumber("oldValue");
    const newValue = getNumber("newValue");

    if (oldValue === null || newValue === null) {
        alert("Please enter both values.");
        return;
    }

    if (oldValue <= 0 || newValue < 0) {
        alert("Original value must be greater than zero and new value cannot be negative.");
        return;
    }

    const change = ((newValue - oldValue) / oldValue) * 100;

    let message;

    if (change > 0) {
        message = change.toFixed(2) + "% Increase";
    }
    else if (change < 0) {
        message = Math.abs(change).toFixed(2) + "% Decrease";
    }
    else {
        message = "No Change (0%)";
    }

    showResult("result3", "answer3", message);

});
