
/* =========================================
   UFOUNDTOOLS — MERGE PDF
========================================= */

const fileInput = document.getElementById("mpdfFileInput");
const browseButton = document.getElementById("mpdfBrowseButton");
const uploadArea = document.getElementById("mpdfUpload");

const filesSection = document.getElementById("mpdfFilesSection");
const fileList = document.getElementById("mpdfFileList");
const fileCount = document.getElementById("mpdfFileCount");

const clearButton = document.getElementById("mpdfClearButton");

const settingsSection = document.getElementById("mpdfSettings");
const mergeButton = document.getElementById("mpdfMergeButton");
const statusMessage = document.getElementById("mpdfStatus");

const MAX_FILES = 20;
const MAX_FILE_SIZE = 30 * 1024 * 1024;
const MAX_TOTAL_PAGES = 500;

let selectedFiles = [];
let isMerging = false;


/* =========================================
   OPEN FILE SELECTOR
========================================= */

browseButton.addEventListener("click", () => {

    if (!isMerging) {
        fileInput.click();
    }

});


/* =========================================
   HANDLE FILE SELECTION
========================================= */

fileInput.addEventListener("change", async () => {

    await addPDFs(fileInput.files);

    fileInput.value = "";

});


/* =========================================
   DRAG AND DROP
========================================= */

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    if (!isMerging) {
        uploadArea.classList.add("mpdf-dragging");
    }

});


uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("mpdf-dragging");

});


uploadArea.addEventListener("drop", async (event) => {

    event.preventDefault();

    uploadArea.classList.remove("mpdf-dragging");

    if (!isMerging) {
        await addPDFs(event.dataTransfer.files);
    }

});


/* =========================================
   ADD PDF FILES
========================================= */

async function addPDFs(files) {

    if (isMerging) return;

    const fileArray = Array.from(files);

    let addedCount = 0;
    let errorCount = 0;

    showStatus("Checking selected PDF files...", "info");

    for (const file of fileArray) {

        if (selectedFiles.length >= MAX_FILES) {
            errorCount++;
            continue;
        }

        const isPDF =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPDF || file.size === 0 || file.size > MAX_FILE_SIZE) {
            errorCount++;
            continue;
        }

        const duplicate = selectedFiles.some((item) =>
            item.file.name === file.name &&
            item.file.size === file.size &&
            item.file.lastModified === file.lastModified
        );

        if (duplicate) {
            errorCount++;
            continue;
        }

        try {

            if (!window.PDFLib || !window.PDFLib.PDFDocument) {
                throw new Error("PDF library could not be loaded.");
            }

            const bytes = new Uint8Array(await file.arrayBuffer());

            const pdfDocument = await PDFLib.PDFDocument.load(bytes);

            const pageCount = pdfDocument.getPageCount();

            if (pageCount < 1) {
                errorCount++;
                continue;
            }

            const existingPageCount = selectedFiles.reduce(
                (total, item) => total + item.pageCount,
                0
            );

            if (existingPageCount + pageCount > MAX_TOTAL_PAGES) {
                errorCount++;
                continue;
            }

            selectedFiles.push({

                id: crypto.randomUUID(),
                file: file,
                bytes: bytes,
                pageCount: pageCount

            });

            addedCount++;

        } catch (error) {

            console.error("PDF loading error:", error);

            errorCount++;

        }

    }

    renderFiles();

    if (addedCount > 0 && errorCount === 0) {

        showStatus(
            `${addedCount} PDF file(s) added successfully.`,
            "success"
        );

    } else if (addedCount > 0 && errorCount > 0) {

        showStatus(
            `${addedCount} PDF file(s) added. ${errorCount} file(s) skipped because they were invalid, duplicated or exceeded a limit.`,
            "error"
        );

    } else if (errorCount > 0) {

        showStatus(
            "No files were added. Check the PDF format, file size and page limit.",
            "error"
        );

    } else {

        showStatus("", "");

    }

}


/* =========================================
   DISPLAY SELECTED PDF FILES
========================================= */

function renderFiles() {

    fileList.innerHTML = "";

    selectedFiles.forEach((item, index) => {

        const card = document.createElement("div");

        card.className = "mpdf-file-card";

        // PDF icon
        const icon = document.createElement("div");

        icon.className = "mpdf-file-icon";

        icon.textContent = "📄";

        // File details
        const details = document.createElement("div");

        details.className = "mpdf-file-details";

        const name = document.createElement("strong");

        name.textContent = item.file.name;

        const info = document.createElement("small");

        info.textContent =
            `${item.pageCount} page(s) · ${formatFileSize(item.file.size)}`;

        details.appendChild(name);
        details.appendChild(info);

        // Order controls
        const controls = document.createElement("div");

        controls.className = "mpdf-file-controls";

        const upButton = document.createElement("button");

        upButton.type = "button";
        upButton.className = "mpdf-order-button";
        upButton.textContent = "↑";
        upButton.disabled = index === 0;
        upButton.title = "Move PDF up";
        upButton.setAttribute("aria-label", `Move ${item.file.name} up`);

        upButton.addEventListener("click", () => {
            moveFile(index, -1);
        });

        const downButton = document.createElement("button");

        downButton.type = "button";
        downButton.className = "mpdf-order-button";
        downButton.textContent = "↓";
        downButton.disabled = index === selectedFiles.length - 1;
        downButton.title = "Move PDF down";
        downButton.setAttribute("aria-label", `Move ${item.file.name} down`);

        downButton.addEventListener("click", () => {
            moveFile(index, 1);
        });

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.className = "mpdf-remove-button";
        removeButton.textContent = "✕";
        removeButton.title = "Remove PDF";
        removeButton.setAttribute("aria-label", `Remove ${item.file.name}`);

        removeButton.addEventListener("click", () => {
            removeFile(item.id);
        });

        controls.appendChild(upButton);
        controls.appendChild(downButton);
        controls.appendChild(removeButton);

        card.appendChild(icon);
        card.appendChild(details);
        card.appendChild(controls);

        fileList.appendChild(card);

    });

    const hasFiles = selectedFiles.length > 0;

    filesSection.hidden = !hasFiles;
    settingsSection.hidden = !hasFiles;

    const totalPages = selectedFiles.reduce(
        (total, item) => total + item.pageCount,
        0
    );

    fileCount.textContent =
        `${selectedFiles.length} of ${MAX_FILES} PDFs selected · ${totalPages} total pages`;

}


/* =========================================
   MOVE PDF UP OR DOWN
========================================= */

function moveFile(index, direction) {

    if (isMerging) return;

    const newIndex = index + direction;

    if (
        newIndex < 0 ||
        newIndex >= selectedFiles.length
    ) {
        return;
    }

    const temporary = selectedFiles[index];

    selectedFiles[index] = selectedFiles[newIndex];

    selectedFiles[newIndex] = temporary;

    renderFiles();

}


/* =========================================
   REMOVE SINGLE PDF
========================================= */

function removeFile(id) {

    if (isMerging) return;

    selectedFiles = selectedFiles.filter(
        item => item.id !== id
    );

    renderFiles();

    showStatus("", "");

}


/* =========================================
   CLEAR ALL PDF FILES
========================================= */

clearButton.addEventListener("click", () => {

    if (isMerging) return;

    selectedFiles = [];

    renderFiles();

    showStatus("", "");

});


/* =========================================
   MERGE PDF FILES
========================================= */

mergeButton.addEventListener("click", async () => {

    if (selectedFiles.length < 2) {

        showStatus(
            "Please select at least two PDF files to merge.",
            "error"
        );

        return;

    }

    if (!window.PDFLib || !window.PDFLib.PDFDocument) {

        showStatus(
            "The PDF library could not be loaded. Check your internet connection and refresh the page.",
            "error"
        );

        return;

    }

    isMerging = true;

    mergeButton.disabled = true;
    mergeButton.textContent = "Merging PDFs...";

    showStatus("Preparing your merged PDF...", "info");

    try {

        const mergedPDF = await PDFLib.PDFDocument.create();

        let completedPages = 0;

        const totalPages = selectedFiles.reduce(
            (total, item) => total + item.pageCount,
            0
        );

        for (let i = 0; i < selectedFiles.length; i++) {

            const item = selectedFiles[i];

            showStatus(
                `Processing ${item.file.name} (${i + 1} of ${selectedFiles.length})...`,
                "info"
            );

            const sourcePDF = await PDFLib.PDFDocument.load(item.bytes);

            const pageIndices = sourcePDF.getPageIndices();

            const copiedPages = await mergedPDF.copyPages(
                sourcePDF,
                pageIndices
            );

            copiedPages.forEach((page) => {

                mergedPDF.addPage(page);

                completedPages++;

            });

            showStatus(
                `Merged ${completedPages} of ${totalPages} pages...`,
                "info"
            );

        }

        const mergedBytes = await mergedPDF.save();

        const mergedBlob = new Blob(
            [mergedBytes],
            { type: "application/pdf" }
        );

        const downloadURL = URL.createObjectURL(mergedBlob);

        const link = document.createElement("a");

        link.href = downloadURL;

        link.download = "merged-document.pdf";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {

            URL.revokeObjectURL(downloadURL);

        }, 1000);

        showStatus(
            `Successfully merged ${selectedFiles.length} PDF files into one document with ${completedPages} pages!`,
            "success"
        );

    } catch (error) {

        console.error("PDF merge error:", error);

        showStatus(
            "Could not merge the PDF files. One or more files may be damaged, encrypted or unsupported.",
            "error"
        );

    } finally {

        isMerging = false;

        mergeButton.disabled = false;
        mergeButton.textContent = "Merge PDF Files";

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
   STATUS MESSAGE
========================================= */

function showStatus(message, type) {

    statusMessage.textContent = message;

    statusMessage.className = "mpdf-status";

    if (type) {
        statusMessage.classList.add(`mpdf-${type}`);
    }

}
