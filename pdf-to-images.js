
/* =========================================
   UFOUNDTOOLS — PDF TO IMAGES
========================================= */

const fileInput = document.getElementById("p2iFileInput");
const browseButton = document.getElementById("p2iBrowseButton");
const uploadArea = document.getElementById("p2iUpload");

const fileInfo = document.getElementById("p2iFileInfo");
const fileName = document.getElementById("p2iFileName");
const fileDetails = document.getElementById("p2iFileDetails");

const removeButton = document.getElementById("p2iRemoveButton");

const settingsSection = document.getElementById("p2iSettings");

const formatInput = document.getElementById("p2iFormat");
const scaleInput = document.getElementById("p2iScale");
const qualityInput = document.getElementById("p2iQuality");

const qualitySetting = document.getElementById("p2iQualitySetting");

const convertButton = document.getElementById("p2iConvertButton");
const statusMessage = document.getElementById("p2iStatus");

const resultsSection = document.getElementById("p2iResults");
const imageGrid = document.getElementById("p2iImageGrid");
const resultCount = document.getElementById("p2iResultCount");

const downloadAllButton = document.getElementById("p2iDownloadAll");
const zipStatus = document.getElementById("p2iZipStatus");


/* =========================================
   SETTINGS
========================================= */

const MAX_FILE_SIZE = 30 * 1024 * 1024;
const MAX_PAGES = 50;

let selectedFile = null;
let pdfDocument = null;

let convertedImages = [];

let conversionVersion = 0;


/* =========================================
   PDF.JS WORKER
========================================= */

if (window.pdfjsLib) {

    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

}


/* =========================================
   OPEN FILE SELECTOR
========================================= */

browseButton.addEventListener("click", () => {

    fileInput.click();

});


/* =========================================
   FILE SELECTION
========================================= */

fileInput.addEventListener("change", async () => {

    await handlePDF(fileInput.files[0]);

    fileInput.value = "";

});


/* =========================================
   DRAG AND DROP
========================================= */

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    uploadArea.classList.add("p2i-dragging");

});


uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("p2i-dragging");

});


uploadArea.addEventListener("drop", async (event) => {

    event.preventDefault();

    uploadArea.classList.remove("p2i-dragging");

    const file = event.dataTransfer.files[0];

    await handlePDF(file);

});


/* =========================================
   LOAD PDF
========================================= */

async function handlePDF(file) {

    if (!file) return;

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {

        showStatus("Please select a valid PDF file.", "error");
        return;

    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {

        showStatus(
            "PDF must be larger than 0 bytes and no bigger than 30 MB.",
            "error"
        );

        return;

    }

    if (!window.pdfjsLib) {

        showStatus(
            "PDF library could not be loaded. Check your internet connection and refresh the page.",
            "error"
        );

        return;

    }

    removeCurrentPDF();

    selectedFile = file;

    showStatus("Loading your PDF...", "info");

    try {

        const fileBuffer = await file.arrayBuffer();

        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(fileBuffer)
        });

        pdfDocument = await loadingTask.promise;

        if (pdfDocument.numPages > MAX_PAGES) {

            removeCurrentPDF();

            showStatus(
                `This tool currently supports PDFs with a maximum of ${MAX_PAGES} pages.`,
                "error"
            );

            return;

        }

        if (pdfDocument.numPages < 1) {

            removeCurrentPDF();

            showStatus("The PDF does not contain any pages.", "error");
            return;

        }

        fileName.textContent = file.name;

        fileDetails.textContent =
            `${pdfDocument.numPages} pages · ${formatFileSize(file.size)}`;

        fileInfo.hidden = false;
        settingsSection.hidden = false;

        resultsSection.hidden = true;

        showStatus(
            "PDF loaded successfully. Choose your settings and convert.",
            "success"
        );

    } catch (error) {

        console.error("PDF loading error:", error);

        removeCurrentPDF();

        showStatus(
            "Could not open this PDF. It may be damaged, password-protected or unsupported.",
            "error"
        );

    }

}


/* =========================================
   REMOVE CURRENT PDF
========================================= */

function removeCurrentPDF() {

    conversionVersion++;

    if (pdfDocument) {

        pdfDocument.destroy().catch(() => {});

    }

    pdfDocument = null;
    selectedFile = null;

    convertedImages = [];

    fileInfo.hidden = true;
    settingsSection.hidden = true;
    resultsSection.hidden = true;

    imageGrid.innerHTML = "";

    convertButton.disabled = false;
    convertButton.textContent = "Convert PDF to Images";

    downloadAllButton.disabled = false;
    downloadAllButton.textContent = "Download All ZIP";

    showStatus("", "");
    showZipStatus("", "");

}


/* =========================================
   REMOVE BUTTON
========================================= */

removeButton.addEventListener("click", () => {

    removeCurrentPDF();

});


/* =========================================
   IMAGE FORMAT SETTINGS
========================================= */

formatInput.addEventListener("change", () => {

    qualitySetting.hidden = formatInput.value !== "jpeg";

});


/* =========================================
   CONVERT PDF
========================================= */

convertButton.addEventListener("click", async () => {

    if (!pdfDocument || !selectedFile) {

        showStatus("Please upload a PDF first.", "error");
        return;

    }

    if (!window.JSZip) {

        showStatus(
            "ZIP library could not be loaded. Check your internet connection.",
            "error"
        );

        return;

    }

    const currentVersion = ++conversionVersion;

    convertedImages = [];

    imageGrid.innerHTML = "";

    resultsSection.hidden = true;

    convertButton.disabled = true;
    convertButton.textContent = "Converting...";

    const format = formatInput.value;
    const scale = Number(scaleInput.value);
    const quality = Number(qualityInput.value);

    const mimeType =
        format === "jpeg" ? "image/jpeg" : "image/png";

    const extension =
        format === "jpeg" ? "jpg" : "png";

    try {

        for (
            let pageNumber = 1;
            pageNumber <= pdfDocument.numPages;
            pageNumber++
        ) {

            if (currentVersion !== conversionVersion) {
                return;
            }

            showStatus(
                `Converting page ${pageNumber} of ${pdfDocument.numPages}...`,
                "info"
            );

            const page = await pdfDocument.getPage(pageNumber);

            const viewport = page.getViewport({
                scale: scale
            });

            const canvas = document.createElement("canvas");

            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);

            const context = canvas.getContext("2d", {
                alpha: false
            });

            if (!context) {
                throw new Error("Could not create an image canvas.");
            }

            context.fillStyle = "#ffffff";

            context.fillRect(
                0,
                0,
                canvas.width,
                canvas.height
            );

            await page.render({

                canvasContext: context,
                viewport: viewport

            }).promise;

            if (currentVersion !== conversionVersion) {
                return;
            }

            const imageBlob = await new Promise((resolve, reject) => {

                canvas.toBlob((blob) => {

                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error("Could not create an image file."));
                    }

                }, mimeType, quality);

            });

            const imageURL = URL.createObjectURL(imageBlob);

            convertedImages.push({

                pageNumber: pageNumber,
                blob: imageBlob,
                url: imageURL,
                filename: `page-${pageNumber}.${extension}`

            });

            // Release canvas memory.
            canvas.width = 0;
            canvas.height = 0;

            page.cleanup();

        }

        if (currentVersion !== conversionVersion) {
            return;
        }

        displayConvertedImages();

        resultsSection.hidden = false;

        showStatus(
            `Successfully converted all ${convertedImages.length} PDF pages!`,
            "success"
        );

    } catch (error) {

        if (currentVersion !== conversionVersion) {
            return;
        }

        console.error("PDF conversion error:", error);

        convertedImages.forEach((item) => {
            URL.revokeObjectURL(item.url);
        });

        convertedImages = [];

        imageGrid.innerHTML = "";

        resultsSection.hidden = true;

        showStatus(
            error.message || "Something went wrong during conversion.",
            "error"
        );

    } finally {

        if (currentVersion === conversionVersion) {

            convertButton.disabled = false;
            convertButton.textContent = "Convert PDF to Images";

        }

    }

});


/* =========================================
   DISPLAY CONVERTED IMAGES
========================================= */

function displayConvertedImages() {

    imageGrid.innerHTML = "";

    convertedImages.forEach((item) => {

        const card = document.createElement("div");

        card.className = "p2i-image-card";

        const preview = document.createElement("img");

        preview.src = item.url;

        preview.alt = `PDF page ${item.pageNumber}`;

        const details = document.createElement("div");

        details.className = "p2i-image-details";

        const pageLabel = document.createElement("strong");

        pageLabel.textContent = `PDF Page ${item.pageNumber}`;

        const sizeLabel = document.createElement("small");

        sizeLabel.textContent = formatFileSize(item.blob.size);

        const downloadButton = document.createElement("button");

        downloadButton.type = "button";

        downloadButton.className = "p2i-download-button";

        downloadButton.textContent = "Download Image";

        downloadButton.addEventListener("click", () => {

            downloadImage(item);

        });

        details.appendChild(pageLabel);
        details.appendChild(sizeLabel);

        card.appendChild(preview);
        card.appendChild(details);
        card.appendChild(downloadButton);

        imageGrid.appendChild(card);

    });

    resultCount.textContent =
        `${convertedImages.length} images created successfully.`;

}


/* =========================================
   DOWNLOAD SINGLE IMAGE
========================================= */

function downloadImage(item) {

    const link = document.createElement("a");

    link.href = item.url;

    link.download = item.filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

}


/* =========================================
   DOWNLOAD ALL IMAGES AS ZIP
========================================= */

downloadAllButton.addEventListener("click", async () => {

    if (convertedImages.length === 0) {

        showZipStatus("No converted images available.", "error");
        return;

    }

    if (!window.JSZip) {

        showZipStatus("ZIP library could not be loaded.", "error");
        return;

    }

    downloadAllButton.disabled = true;

    downloadAllButton.textContent = "Creating ZIP...";

    showZipStatus("Preparing your ZIP file...", "info");

    try {

        const zip = new JSZip();

        convertedImages.forEach((item) => {

            zip.file(item.filename, item.blob);

        });

        const zipBlob = await zip.generateAsync({

            type: "blob",
            compression: "DEFLATE",
            compressionOptions: {
                level: 4
            }

        }, (metadata) => {

            showZipStatus(
                `Creating ZIP: ${Math.round(metadata.percent)}%`,
                "info"
            );

        });

        const zipURL = URL.createObjectURL(zipBlob);

        const link = document.createElement("a");

        link.href = zipURL;

        link.download = "pdf-images.zip";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {

            URL.revokeObjectURL(zipURL);

        }, 1000);

        showZipStatus("ZIP file downloaded successfully!", "success");

    } catch (error) {

        console.error("ZIP error:", error);

        showZipStatus(
            "Could not create the ZIP file. Please try again.",
            "error"
        );

    } finally {

        downloadAllButton.disabled = false;

        downloadAllButton.textContent = "Download All ZIP";

    }

});


/* =========================================
   FILE SIZE FORMAT
========================================= */

function formatFileSize(bytes) {

    if (bytes < 1024) {
        return bytes + " B";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(1) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";

}


/* =========================================
   STATUS MESSAGES
========================================= */

function showStatus(message, type) {

    statusMessage.textContent = message;

    statusMessage.className = "p2i-status";

    if (type) {
        statusMessage.classList.add(`p2i-${type}`);
    }

}


function showZipStatus(message, type) {

    zipStatus.textContent = message;

    zipStatus.className = "p2i-status";

    if (type) {
        zipStatus.classList.add(`p2i-${type}`);
    }

}
