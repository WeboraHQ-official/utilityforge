
// UtilityForge - JSON Formatter & Validator

const jsonInput = document.getElementById("jsonInput");
const jsonOutput = document.getElementById("jsonOutput");
const jsonStatus = document.getElementById("jsonStatus");

const formatBtn = document.getElementById("formatBtn");
const minifyBtn = document.getElementById("minifyBtn");
const validateBtn = document.getElementById("validateBtn");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");


// Display status messages

function showStatus(message, type = "") {

    jsonStatus.textContent = message;
    jsonStatus.className = "json-status";

    if (type !== "") {
        jsonStatus.classList.add(type);
    }

}


// Read and validate input JSON

function getJSON() {

    const input = jsonInput.value.trim();

    if (input === "") {

        showStatus("Please enter some JSON data.", "error");
        return null;

    }

    try {

        return JSON.parse(input);

    } catch (error) {

        showStatus("Invalid JSON: " + error.message, "error");
        jsonOutput.value = "";
        return null;

    }

}


// 1. FORMAT JSON

formatBtn.addEventListener("click", function () {

    const data = getJSON();

    if (data === null) {
        return;
    }

    jsonOutput.value = JSON.stringify(data, null, 4);

    showStatus("✓ Valid JSON! Formatting completed.", "success");

});


// 2. MINIFY JSON

minifyBtn.addEventListener("click", function () {

    const data = getJSON();

    if (data === null) {
        return;
    }

    jsonOutput.value = JSON.stringify(data);

    showStatus("✓ JSON successfully minified.", "success");

});


// 3. VALIDATE JSON

validateBtn.addEventListener("click", function () {

    const data = getJSON();

    if (data === null) {
        return;
    }

    jsonOutput.value = JSON.stringify(data, null, 4);

    showStatus("✓ Your JSON is valid!", "success");

});


// 4. COPY OUTPUT

copyBtn.addEventListener("click", async function () {

    if (jsonOutput.value.trim() === "") {

        showStatus("There is no output to copy.", "error");
        return;

    }

    try {

        await navigator.clipboard.writeText(jsonOutput.value);

        showStatus("✓ Output copied to clipboard!", "success");

    } catch (error) {

        jsonOutput.focus();
        jsonOutput.select();

        const copied = document.execCommand("copy");

        if (copied) {
            showStatus("✓ Output copied to clipboard!", "success");
        } else {
            showStatus("Copy failed. Please copy the output manually.", "error");
        }

    }

});


// 5. CLEAR ALL

clearBtn.addEventListener("click", function () {

    jsonInput.value = "";
    jsonOutput.value = "";

    showStatus("Editor cleared. Ready for new JSON data.");

});
