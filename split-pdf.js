
/* =========================================
   UFOUNDTOOLS — SPLIT PDF
========================================= */

const fileInput = document.getElementById("spdfFileInput");
const browseButton = document.getElementById("spdfBrowseButton");
const uploadArea = document.getElementById("spdfUpload");

const fileInfo = document.getElementById("spdfFileInfo");
const fileName = document.getElementById("spdfFileName");
const pageCountText = document.getElementById("spdfPageCount");
const removeButton = document.getElementById("spdfRemoveButton");

const settings = document.getElementById("spdfSettings");
const pageInput = document.getElementById("spdfPageInput");
const selectionArea = document.getElementById("spdfSelection");

const splitButton = document.getElementById("spdfSplitButton");
const statusMessage = document.getElementById("spdfStatus");

const resultsSection = document.getElementById("spdfResults");
const resultList = document.getElementById("spdfResultList");
const resultInfo = document.getElementById("spdfResultInfo");
const downloadAllButton = document.getElementById("spdfDownloadAll");

const MAX_FILE_SIZE = 30 * 1024 * 1024;
const MAX_PAGES = 500;

let originalPDF = null;
let originalFileName = "";
let totalPages = 0;

let generatedFiles = [];
let isProcessing = false;


/* =========================================
   FILE SELECTION
========================================= */

browseButton.addEventListener("click", () => {

    if (!isProcessing) {
        fileInput.click();
    }

});


fileInput.addEventListener("change", async () => {

    await loadPDF(fileInput.files[0]);

    fileInput.value = "";

});


/* =========================================
   DRAG AND DROP
========================================= */

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    if (!isProcessing) {
        uploadArea.classList.add("spdf-dragging");
    }

});


uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("spdf-dragging");

});


uploadArea.addEventListener("drop", async (event) => {

    event.preventDefault();

    uploadArea.classList.remove("spdf-dragging");

    if (!isProcessing) {
        await loadPDF(event.dataTransfer.files[0]);
    }

});


/* =========================================
   LOAD PDF
========================================= */

async function loadPDF(file) {

    if (!file || isProcessing) return;

    const isPDF =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {

        showStatus("Please select a valid PDF file.", "error");

        return;

    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {

        showStatus("The PDF must be larger than 0 bytes and no more than 30 MB.", "error");

        return;

    }

    if (!window.PDFLib || !window.PDFLib.PDFDocument) {

        showStatus("PDF library could not be loaded. Check your internet connection.", "error");

        return;

    }

    showStatus("Loading your PDF...", "info");

    try {

        const bytes = new Uint8Array(await file.arrayBuffer());

        const pdfDocument = await PDFLib.PDFDocument.load(bytes);

        const pages = pdfDocument.getPageCount();

        if (pages < 1 || pages > MAX_PAGES) {

            showStatus(
                `Your PDF must contain between 1 and ${MAX_PAGES} pages.`,
                "error"
            );

            return;

        }

        originalPDF = pdfDocument;
        originalFileName = file.name;
        totalPages = pages;

        generatedFiles = [];

        fileName.textContent = file.name;

        pageCountText.textContent =
            `${pages} page(s) · ${formatFileSize(file.size)}`;

        fileInfo.hidden = false;
        settings.hidden = false;
        resultsSection.hidden = true;

        pageInput.value = "";

        document.querySelector(
            'input[name="spdfMode"][value="selected"]'
        ).checked = true;

        selectionArea.hidden = false;

        showStatus("PDF loaded successfully.", "success");

    } catch (error) {

        console.error("PDF loading error:", error);

        showStatus(
            "Could not open this PDF. It may be damaged, encrypted or unsupported.",
            "error"
        );

    }

}


/* =========================================
   REMOVE PDF
========================================= */

removeButton.addEventListener("click", () => {

    if (isProcessing) return;

    originalPDF = null;
    originalFileName = "";
    totalPages = 0;

    generatedFiles = [];

    fileInfo.hidden = true;
    settings.hidden = true;
    resultsSection.hidden = true;

    pageInput.value = "";

    showStatus("", "");

});


/* =========================================
   MODE SELECTION
========================================= */

document.querySelectorAll('input[name="spdfMode"]').forEach((radio) => {

    radio.addEventListener("change", () => {

        const selectedMode = document.querySelector(
            'input[name="spdfMode"]:checked'
        ).value;

        selectionArea.hidden = selectedMode !== "selected";

        showStatus("", "");

    });

});


/* =========================================
   PARSE PAGE RANGES
========================================= */

function parsePageRanges(value) {

    const parts = value.split(",").map(item => item.trim());

    const groups = [];

    const usedPages = new Set();

    if (parts.length === 0 || parts.some(part => !part)) {

        throw new Error("Please enter valid page numbers or ranges.");

    }

    for (const part of parts) {

        let start;
        let end;

        if (/^\d+$/.test(part)) {

            start = Number(part);
            end = start;

        } else if (/^\d+\s*-\s*\d+$/.test(part)) {

            const range = part.split("-").map(Number);

            start = range[0];
            end = range[1];

        } else {

            throw new Error(
                `Invalid page entry: "${part}". Use numbers or ranges like 2-5.`
            );

        }

        if (
            !Number.isSafeInteger(start) ||
            !Number.isSafeInteger(end) ||
            start < 1 ||
            end > totalPages ||
            start > end
        ) {

            throw new Error(
                `Invalid range "${part}". Enter pages between 1 and ${totalPages}.`
            );

        }

        const pages = [];

        for (let page = start; page <= end; page++) {

            if (usedPages.has(page)) {

                throw new Error(
                    `Page ${page} appears more than once. Remove duplicate page numbers or ranges.`
                );

            }

            usedPages.add(page);

            pages.push(page - 1);

        }

        groups.push({

            pages: pages,
            label: start === end
                ? `Page ${start}`
                : `Pages ${start}-${end}`

        });

    }

    return groups;

}


/* =========================================
   SPLIT PDF
========================================= */

splitButton.addEventListener("click", async () => {

    if (!originalPDF || isProcessing) return;

    if (!window.PDFLib || !window.PDFLib.PDFDocument) {

        showStatus("PDF library is unavailable. Please refresh the page.", "error");

        return;

    }

    const selectedMode = document.querySelector(
        'input[name="spdfMode"]:checked'
    ).value;

    let groups = [];

    try {

        if (selectedMode === "selected") {

            const value = pageInput.value.trim();

            if (!value) {

                showStatus(
                    "Please enter the page numbers or ranges you want to extract.",
                    "error"
                );

                return;

            }

            groups = parsePageRanges(value);

        } else {

            for (let page = 0; page < totalPages; page++) {

                groups.push({

                    pages: [page],
                    label: `Page ${page + 1}`

                });

            }

        }

        await generateSplitFiles(groups);

    } catch (error) {

        console.error("Split PDF error:", error);

        showStatus(
            error.message || "Something went wrong while splitting the PDF.",
            "error"
        );

    }

});


/* =========================================
   GENERATE SPLIT FILES
========================================= */

async function generateSplitFiles(groups) {

    isProcessing = true;

    splitButton.disabled = true;
    splitButton.textContent = "Splitting PDF...";

    downloadAllButton.disabled = true;

    resultsSection.hidden = true;

    generatedFiles = [];

    try {

        for (let i = 0; i < groups.length; i++) {

            const group = groups[i];

            showStatus(
                `Creating PDF ${i + 1} of ${groups.length}...`,
                "info"
            );

            const newPDF = await PDFLib.PDFDocument.create();

            const copiedPages = await newPDF.copyPages(
                originalPDF,
                group.pages
            );

            copiedPages.forEach(page => newPDF.addPage(page));

            const pdfBytes = await newPDF.save();

            const blob = new Blob(
                [pdfBytes],
                { type: "application/pdf" }
            );

            generatedFiles.push({

                name: `split-${String(i + 1).padStart(3, "0")}.pdf`,
                label: group.label,
                blob: blob

            });

        }

        renderResults();

        resultsSection.hidden = false;

        showStatus(
            `Successfully created ${generatedFiles.length} PDF file(s).`,
            "success"
        );

    } finally {

        isProcessing = false;

        splitButton.disabled = false;
        splitButton.textContent = "Split PDF";

        downloadAllButton.disabled = false;

    }

}


/* =========================================
   DISPLAY RESULTS
========================================= */

function renderResults() {

    resultList.innerHTML = "";

    generatedFiles.forEach((item, index) => {

        const card = document.createElement("div");

        card.className = "spdf-result-card";

        const details = document.createElement("div");

        details.className = "spdf-result-details";

        const title = document.createElement("strong");

        title.textContent = item.label;

        const info = document.createElement("small");

        info.textContent =
            `${item.name} · ${formatFileSize(item.blob.size)}`;

        details.appendChild(title);
        details.appendChild(info);

        const downloadButton = document.createElement("button");

        downloadButton.type = "button";
        downloadButton.className = "spdf-download-button";
        downloadButton.textContent = "Download";

        downloadButton.addEventListener("click", () => {

            downloadBlob(item.blob, item.name);

        });

        card.appendChild(details);
        card.appendChild(downloadButton);

        resultList.appendChild(card);

    });

    resultInfo.textContent =
        `${generatedFiles.length} PDF file(s) created successfully.`;

}


/* =========================================
   DOWNLOAD ALL AS ZIP
========================================= */

downloadAllButton.addEventListener("click", async () => {

    if (
        generatedFiles.length === 0 ||
        isProcessing
    ) {
        return;
    }

    if (!window.JSZip) {

        showStatus(
            "ZIP library could not be loaded. You can still download files individually.",
            "error"
        );

        return;

    }

    downloadAllButton.disabled = true;
    downloadAllButton.textContent = "Creating ZIP...";

    try {

        const zip = new JSZip();

        generatedFiles.forEach(item => {

            zip.file(item.name, item.blob);

        });

        const zipBlob = await zip.generateAsync({
            type: "blob"
        });

        downloadBlob(zipBlob, "split-pdf-files.zip");

        showStatus("ZIP file downloaded successfully.", "success");

    } catch (error) {

        console.error("ZIP creation error:", error);

        showStatus(
            "Could not create the ZIP file. Please download the PDFs individually.",
            "error"
        );

    } finally {

        downloadAllButton.disabled = false;
        downloadAllButton.textContent = "Download All ZIP";

    }

});


/* =========================================
   DOWNLOAD HELPER
========================================= */

function downloadBlob(blob, filename) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

}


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
   STATUS MESSAGE
========================================= */

function showStatus(message, type) {

    statusMessage.textContent = message;

    statusMessage.className = "spdf-status";

    if (type) {
        statusMessage.classList.add(`spdf-${type}`);
    }

}
