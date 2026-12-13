
/* =========================================
   UFOUNDTOOLS — COMPRESS PDF
========================================= */

const cpdfFileInput = document.getElementById("cpdfFileInput");
const cpdfUpload = document.getElementById("cpdfUpload");
const cpdfSelectBtn = document.getElementById("cpdfSelectBtn");

const cpdfFileInfo = document.getElementById("cpdfFileInfo");
const cpdfFileName = document.getElementById("cpdfFileName");
const cpdfFileSize = document.getElementById("cpdfFileSize");
const cpdfPageCount = document.getElementById("cpdfPageCount");

const cpdfRemoveBtn = document.getElementById("cpdfRemoveBtn");
const cpdfSettings = document.getElementById("cpdfSettings");
const cpdfCompressBtn = document.getElementById("cpdfCompressBtn");

const cpdfProgressArea = document.getElementById("cpdfProgressArea");
const cpdfProgressText = document.getElementById("cpdfProgressText");
const cpdfProgressBar = document.getElementById("cpdfProgressBar");

const cpdfResult = document.getElementById("cpdfResult");
const cpdfOriginalSize = document.getElementById("cpdfOriginalSize");
const cpdfCompressedSize = document.getElementById("cpdfCompressedSize");
const cpdfSavedSize = document.getElementById("cpdfSavedSize");
const cpdfResultMessage = document.getElementById("cpdfResultMessage");

const cpdfDownloadBtn = document.getElementById("cpdfDownloadBtn");
const cpdfAgainBtn = document.getElementById("cpdfAgainBtn");
const cpdfStatus = document.getElementById("cpdfStatus");

let cpdfFile = null;
let cpdfPageTotal = 0;
let cpdfCompressedBlob = null;
let cpdfDownloadUrl = null;
let cpdfIsProcessing = false;

const CPDF_MAX_SIZE = 30 * 1024 * 1024;
const CPDF_MAX_PAGES = 50;

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";


/* =========================================
   FILE SIZE FORMATTER
========================================= */

function cpdfFormatSize(bytes) {

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}


/* =========================================
   STATUS MESSAGE
========================================= */

function cpdfShowStatus(message, isError = false) {

    cpdfStatus.textContent = message;

    cpdfStatus.classList.toggle("error", isError);
}


/* =========================================
   FILE SELECTION
========================================= */

cpdfSelectBtn.addEventListener("click", () => {
    cpdfFileInput.click();
});

cpdfFileInput.addEventListener("change", () => {

    const file = cpdfFileInput.files[0];

    if (file) {
        cpdfLoadFile(file);
    }

});


/* =========================================
   LOAD PDF
========================================= */

async function cpdfLoadFile(file) {

    cpdfShowStatus("");

    if (cpdfIsProcessing) return;

    if (file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")) {

        cpdfShowStatus("Please select a valid PDF file.", true);
        return;
    }

    if (file.size > CPDF_MAX_SIZE) {

        cpdfShowStatus("File size must not exceed 30 MB.", true);
        return;
    }

    try {

        const buffer = await file.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
            data: new Uint8Array(buffer)
        }).promise;

        if (pdf.numPages > CPDF_MAX_PAGES) {

            await pdf.destroy();

            cpdfShowStatus(
                "This PDF contains too many pages. Maximum allowed is 50.",
                true
            );

            return;
        }

        cpdfFile = file;
        cpdfPageTotal = pdf.numPages;

        await pdf.destroy();

        cpdfFileName.textContent = file.name;
        cpdfFileSize.textContent = "Size: " + cpdfFormatSize(file.size);
        cpdfPageCount.textContent = "Pages: " + cpdfPageTotal;

        cpdfUpload.hidden = true;
        cpdfFileInfo.hidden = false;
        cpdfSettings.hidden = false;

        cpdfResult.hidden = true;
        cpdfProgressArea.hidden = true;

        cpdfCompressedBlob = null;

    } catch (error) {

        console.error(error);

        cpdfShowStatus(
            "Unable to open this PDF. It may be damaged or password protected.",
            true
        );

    }

}


/* =========================================
   REMOVE PDF
========================================= */

function cpdfRemoveFile() {

    if (cpdfIsProcessing) return;

    cpdfFile = null;
    cpdfPageTotal = 0;
    cpdfCompressedBlob = null;

    cpdfFileInput.value = "";

    if (cpdfDownloadUrl) {
        URL.revokeObjectURL(cpdfDownloadUrl);
        cpdfDownloadUrl = null;
    }

    cpdfUpload.hidden = false;
    cpdfFileInfo.hidden = true;
    cpdfSettings.hidden = true;
    cpdfProgressArea.hidden = true;
    cpdfResult.hidden = true;

    cpdfProgressBar.style.width = "0%";

    cpdfShowStatus("");
}

cpdfRemoveBtn.addEventListener("click", cpdfRemoveFile);


/* =========================================
   DRAG AND DROP
========================================= */

cpdfUpload.addEventListener("dragover", (event) => {

    event.preventDefault();
    cpdfUpload.classList.add("dragging");

});

cpdfUpload.addEventListener("dragleave", () => {

    cpdfUpload.classList.remove("dragging");

});

cpdfUpload.addEventListener("drop", (event) => {

    event.preventDefault();

    cpdfUpload.classList.remove("dragging");

    const file = event.dataTransfer.files[0];

    if (file) {
        cpdfLoadFile(file);
    }

});


/* =========================================
   COMPRESSION SETTINGS
========================================= */

function cpdfGetSettings() {

    const selected = document.querySelector(
        'input[name="cpdfQuality"]:checked'
    );

    const settings = {

        high: {
            scale: 1.7,
            quality: 0.86
        },

        recommended: {
            scale: 1.35,
            quality: 0.72
        },

        maximum: {
            scale: 1.0,
            quality: 0.55
        }

    };

    return settings[selected ? selected.value : "recommended"];
}


/* =========================================
   COMPRESS PDF
========================================= */

cpdfCompressBtn.addEventListener("click", async () => {

    if (!cpdfFile || cpdfIsProcessing) return;

    cpdfIsProcessing = true;

    cpdfCompressBtn.disabled = true;
    cpdfRemoveBtn.disabled = true;

    cpdfResult.hidden = true;
    cpdfProgressArea.hidden = false;

    cpdfProgressBar.style.width = "0%";

    cpdfShowStatus("");

    try {

        const settings = cpdfGetSettings();

        const fileBuffer = await cpdfFile.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
            data: new Uint8Array(fileBuffer)
        }).promise;

        let outputPdf = null;

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {

            cpdfProgressText.textContent =
                "Compressing page " + pageNumber + " of " + pdf.numPages + "...";

            const page = await pdf.getPage(pageNumber);

            const viewport = page.getViewport({
                scale: settings.scale
            });

            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;

            const imageData = canvas.toDataURL(
                "image/jpeg",
                settings.quality
            );

            // Convert PDF page dimensions from CSS pixels to PDF points.
            const pageWidth = (viewport.width / settings.scale) * 0.75;
            const pageHeight = (viewport.height / settings.scale) * 0.75;

            if (!outputPdf) {

                outputPdf = new jspdf.jsPDF({
                    orientation: pageWidth > pageHeight ? "landscape" : "portrait",
                    unit: "pt",
                    format: [pageWidth, pageHeight],
                    compress: true
                });

            } else {

                outputPdf.addPage(
                    [pageWidth, pageHeight],
                    pageWidth > pageHeight ? "landscape" : "portrait"
                );

            }

            outputPdf.addImage(
                imageData,
                "JPEG",
                0,
                0,
                pageWidth,
                pageHeight,
                undefined,
                "FAST"
            );

            // Release the canvas memory after processing each page.
            canvas.width = 0;
            canvas.height = 0;

            page.cleanup();

            const progress = (pageNumber / pdf.numPages) * 100;

            cpdfProgressBar.style.width = progress + "%";

        }

        await pdf.destroy();

        cpdfProgressText.textContent = "Preparing compressed PDF...";

        cpdfCompressedBlob = outputPdf.output("blob");

        cpdfShowResults();

    } catch (error) {

        console.error(error);

        cpdfShowStatus(
            "Something went wrong while compressing the PDF. Please try another file.",
            true
        );

    } finally {

        cpdfIsProcessing = false;

        cpdfCompressBtn.disabled = false;
        cpdfRemoveBtn.disabled = false;

        cpdfProgressArea.hidden = true;

    }

});


/* =========================================
   SHOW RESULTS
========================================= */

function cpdfShowResults() {

    const originalSize = cpdfFile.size;
    const compressedSize = cpdfCompressedBlob.size;

    const difference = originalSize - compressedSize;

    cpdfOriginalSize.textContent = cpdfFormatSize(originalSize);
    cpdfCompressedSize.textContent = cpdfFormatSize(compressedSize);

    if (difference > 0) {

        const percentage = (difference / originalSize) * 100;

        cpdfSavedSize.textContent =
            cpdfFormatSize(difference) + " (" + percentage.toFixed(1) + "% smaller)";

        cpdfResultMessage.textContent =
            "Your PDF file size has been reduced successfully!";

    } else if (difference === 0) {

        cpdfSavedSize.textContent = "No size change";

        cpdfResultMessage.textContent =
            "The compressed PDF has approximately the same file size as the original.";

    } else {

        cpdfSavedSize.textContent =
            cpdfFormatSize(Math.abs(difference)) + " larger";

        cpdfResultMessage.textContent =
            "This PDF became larger after compression. This can happen with text-based or already optimized PDFs.";

    }

    if (cpdfDownloadUrl) {
        URL.revokeObjectURL(cpdfDownloadUrl);
    }

    cpdfDownloadUrl = URL.createObjectURL(cpdfCompressedBlob);

    cpdfResult.hidden = false;

}


/* =========================================
   DOWNLOAD PDF
========================================= */

cpdfDownloadBtn.addEventListener("click", () => {

    if (!cpdfCompressedBlob || !cpdfDownloadUrl) return;

    const link = document.createElement("a");

    link.href = cpdfDownloadUrl;
    link.download = "compressed-document.pdf";

    document.body.appendChild(link);

    link.click();

    link.remove();

});


/* =========================================
   COMPRESS ANOTHER PDF
========================================= */

cpdfAgainBtn.addEventListener("click", () => {

    cpdfRemoveFile();

});
