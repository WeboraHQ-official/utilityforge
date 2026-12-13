
const ueInput = document.getElementById("ueInput");
const ueOutput = document.getElementById("ueOutput");

const encodeMode = document.getElementById("encodeMode");
const decodeMode = document.getElementById("decodeMode");

const convertBtn = document.getElementById("convertBtn");
const inputLabel = document.getElementById("inputLabel");

const inputCount = document.getElementById("inputCount");
const outputCount = document.getElementById("outputCount");

const clearInput = document.getElementById("clearInput");
const copyOutput = document.getElementById("copyOutput");
const ueStatus = document.getElementById("ueStatus");

let currentMode = "encode";


// Update character counts
function updateCounts() {
    inputCount.textContent = `${ueInput.value.length} characters`;
    outputCount.textContent = `${ueOutput.value.length} characters`;
}


// Change mode
function setMode(mode) {
    currentMode = mode;

    encodeMode.classList.toggle("active", mode === "encode");
    decodeMode.classList.toggle("active", mode === "decode");

    inputLabel.textContent =
        mode === "encode"
            ? "Enter text to encode"
            : "Enter URL-encoded text to decode";

    convertBtn.textContent =
        mode === "encode"
            ? "Encode URL"
            : "Decode URL";

    ueInput.placeholder =
        mode === "encode"
            ? "Enter your text or URL here..."
            : "Enter encoded text here...";

    ueOutput.value = "";

    ueStatus.textContent =
        mode === "encode"
            ? "Ready to encode your text."
            : "Ready to decode your text.";

    updateCounts();
}


// Convert text
function convertText() {
    const input = ueInput.value;

    if (!input.trim()) {
        ueOutput.value = "";
        ueStatus.textContent = "Please enter some text first.";
        updateCounts();
        return;
    }

    try {
        if (currentMode === "encode") {
            ueOutput.value = encodeURIComponent(input);
            ueStatus.textContent = "Text encoded successfully!";
        } else {
            ueOutput.value = decodeURIComponent(input);
            ueStatus.textContent = "Text decoded successfully!";
        }

        updateCounts();

    } catch (error) {
        ueOutput.value = "";
        ueStatus.textContent =
            "Invalid encoded text. Please check your input.";

        updateCounts();
    }
}


// Mode buttons
encodeMode.addEventListener("click", () => {
    setMode("encode");
});

decodeMode.addEventListener("click", () => {
    setMode("decode");
});


// Convert button
convertBtn.addEventListener("click", convertText);


// Live character count
ueInput.addEventListener("input", updateCounts);


// Clear input and output
clearInput.addEventListener("click", () => {
    ueInput.value = "";
    ueOutput.value = "";

    ueStatus.textContent = "Input cleared.";

    updateCounts();
});


// Copy output
copyOutput.addEventListener("click", async () => {
    if (!ueOutput.value) {
        ueStatus.textContent = "There is no result to copy.";
        return;
    }

    try {
        await navigator.clipboard.writeText(ueOutput.value);
        ueStatus.textContent = "Result copied successfully!";
    } catch (error) {
        ueStatus.textContent =
            "Unable to copy. Please copy the result manually.";
    }
});


// Initial setup
updateCounts();
