
const qrText = document.getElementById("qrText");
const qrSize = document.getElementById("qrSize");
const qrColor = document.getElementById("qrColor");
const qrBackground = document.getElementById("qrBackground");

const generateBtn = document.getElementById("generateQR");
const clearBtn = document.getElementById("clearQR");
const downloadBtn = document.getElementById("downloadQR");

const qrOutput = document.getElementById("qrOutput");
const qrResultSection = document.getElementById("qrResultSection");
const qrStatus = document.getElementById("qrStatus");

let qrGenerated = false;


// Generate QR Code
generateBtn.addEventListener("click", function () {

    const text = qrText.value.trim();

    if (!text) {
        qrStatus.textContent = "Please enter some text or a URL.";
        qrStatus.style.color = "#f87171";
        return;
    }

    if (text.length > 2000) {
        qrStatus.textContent = "Please enter text shorter than 2000 characters.";
        qrStatus.style.color = "#f87171";
        return;
    }

    if (typeof QRCode === "undefined") {
        qrStatus.textContent = "QR Code library could not load. Please refresh the page.";
        qrStatus.style.color = "#f87171";
        return;
    }

    qrOutput.innerHTML = "";

    const size = Number(qrSize.value);

    try {

        new QRCode(qrOutput, {
            text: text,
            width: size,
            height: size,
            colorDark: qrColor.value,
            colorLight: qrBackground.value,
            correctLevel: QRCode.CorrectLevel.H
        });

        qrGenerated = true;

        qrResultSection.style.display = "block";

        qrStatus.textContent = "QR Code generated successfully!";
        qrStatus.style.color = "#4ade80";

    } catch (error) {

        qrGenerated = false;

        qrStatus.textContent = "Unable to generate QR Code. Try shorter text.";
        qrStatus.style.color = "#f87171";

        qrResultSection.style.display = "none";

    }

});


// Download QR Code
downloadBtn.addEventListener("click", function () {

    if (!qrGenerated) {
        return;
    }

    const canvas = qrOutput.querySelector("canvas");

    if (canvas) {

        const link = document.createElement("a");

        link.download = "ufoundtools-qr-code.png";
        link.href = canvas.toDataURL("image/png");

        link.click();

        return;
    }

    const image = qrOutput.querySelector("img");

    if (image && image.src) {

        const link = document.createElement("a");

        link.download = "ufoundtools-qr-code.png";
        link.href = image.src;

        link.click();

    }

});


// Clear Everything
clearBtn.addEventListener("click", function () {

    qrText.value = "";

    qrOutput.innerHTML = "";

    qrResultSection.style.display = "none";

    qrStatus.textContent = "";

    qrGenerated = false;

});


// Hide result initially
qrResultSection.style.display = "none";
