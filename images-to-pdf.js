
/* =========================================
   UFOUNDTOOLS — IMAGES TO PDF
========================================= */

const fileInput = document.getElementById("itpFileInput");
const browseButton = document.getElementById("itpBrowseButton");
const uploadArea = document.getElementById("itpUpload");

const imagesSection = document.getElementById("itpImagesSection");
const imageGrid = document.getElementById("itpImageGrid");
const imageCount = document.getElementById("itpImageCount");

const clearButton = document.getElementById("itpClearButton");

const settingsSection = document.getElementById("itpSettings");
const convertButton = document.getElementById("itpConvertButton");
const statusMessage = document.getElementById("itpStatus");

const pageSizeInput = document.getElementById("itpPageSize");
const orientationInput = document.getElementById("itpOrientation");
const marginInput = document.getElementById("itpMargin");

let selectedImages = [];

const MAX_FILES = 20;
const MAX_FILE_SIZE = 20 * 1024 * 1024;

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];


/* =========================================
   OPEN FILE SELECTOR
========================================= */

browseButton.addEventListener("click", () => {
    fileInput.click();
});


/* =========================================
   HANDLE FILE SELECTION
========================================= */

fileInput.addEventListener("change", () => {

    addImages(fileInput.files);

    fileInput.value = "";

});


/* =========================================
   DRAG AND DROP
========================================= */

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    uploadArea.classList.add("itp-dragging");

});


uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("itp-dragging");

});


uploadArea.addEventListener("drop", (event) => {

    event.preventDefault();

    uploadArea.classList.remove("itp-dragging");

    addImages(event.dataTransfer.files);

});


/* =========================================
   GET NEXT AVAILABLE PAGE NUMBER
========================================= */

function getNextPageNumber() {

    const usedNumbers = selectedImages.map(item => item.pageNumber);

    for (let number = 1; number <= MAX_FILES; number++) {

        if (!usedNumbers.includes(number)) {
            return number;
        }

    }

    return null;

}


/* =========================================
   ADD IMAGES
========================================= */

function addImages(files) {

    const fileList = Array.from(files);

    let addedCount = 0;
    let errorCount = 0;

    fileList.forEach((file) => {

        if (!allowedTypes.includes(file.type)) {
            errorCount++;
            return;
        }

        if (file.size === 0 || file.size > MAX_FILE_SIZE) {
            errorCount++;
            return;
        }

        if (selectedImages.length >= MAX_FILES) {
            errorCount++;
            return;
        }

        const duplicate = selectedImages.some((item) =>
            item.file.name === file.name &&
            item.file.size === file.size &&
            item.file.lastModified === file.lastModified
        );

        if (duplicate) {
            errorCount++;
            return;
        }

        const pageNumber = getNextPageNumber();

        if (pageNumber === null) {
            errorCount++;
            return;
        }

        selectedImages.push({

            file: file,
            url: URL.createObjectURL(file),
            id: crypto.randomUUID(),
            pageNumber: pageNumber

        });

        addedCount++;

    });

    renderImages();

    if (errorCount > 0) {

        showStatus(
            `${addedCount} image(s) added. ${errorCount} file(s) skipped. Check file type, size, duplicates and the 20-image limit.`,
            "error"
        );

    } else if (addedCount > 0) {

        showStatus(
            `${addedCount} image(s) added successfully.`,
            "success"
        );

    }

}


/* =========================================
   DISPLAY SELECTED IMAGES
========================================= */

function renderImages() {

    imageGrid.innerHTML = "";

    selectedImages.forEach((item, index) => {

        const card = document.createElement("div");
        card.className = "itp-image-card";

        const image = document.createElement("img");
        image.src = item.url;
        image.alt = `Selected image ${index + 1}`;

        const details = document.createElement("div");
        details.className = "itp-image-details";

        const name = document.createElement("span");
        name.textContent = item.file.name;

        const size = document.createElement("small");
        size.textContent = formatFileSize(item.file.size);

        details.appendChild(name);
        details.appendChild(size);

        // Page number editor
        const pageEditor = document.createElement("div");
        pageEditor.className = "itp-page-editor";

        const pageLabel = document.createElement("label");
        pageLabel.textContent = "PDF Page";

        const pageInput = document.createElement("input");

        pageInput.type = "number";
        pageInput.min = "1";
        pageInput.max = String(MAX_FILES);
        pageInput.step = "1";
        pageInput.value = item.pageNumber;

        pageInput.setAttribute(
            "aria-label",
            `PDF page number for ${item.file.name}`
        );

        
        pageInput.addEventListener("change", () => {

            const newNumber = Number(pageInput.value);

            if (
                !Number.isInteger(newNumber) ||
                newNumber < 1 ||
                newNumber > MAX_FILES
            ) {

                showStatus(
                    `Page numbers must be between 1 and ${MAX_FILES}.`,
                    "error"
                );

                renderImages();
                return;

            }

            // Remember the image's current page number.
            const oldNumber = item.pageNumber;

            // Find another image already using the requested page.
            const existingImage = selectedImages.find((otherItem) =>
                otherItem.id !== item.id &&
                otherItem.pageNumber === newNumber
            );

            // If occupied, swap the two page numbers.
            if (existingImage) {
                existingImage.pageNumber = oldNumber;
            }

            // Assign the requested page number.
            item.pageNumber = newNumber;

            // Refresh the image cards.
            renderImages();

            showStatus(
                "Page order updated successfully!",
                "success"
            );

        });


        pageEditor.appendChild(pageLabel);
        pageEditor.appendChild(pageInput);

        details.appendChild(pageEditor);

        // Remove button
        const removeButton = document.createElement("button");

        removeButton.className = "itp-remove-button";
        removeButton.type = "button";
        removeButton.textContent = "✕";

        removeButton.setAttribute(
            "aria-label",
            `Remove ${item.file.name}`
        );

        removeButton.addEventListener("click", () => {
            removeImage(item.id);
        });

        card.appendChild(image);
        card.appendChild(details);
        card.appendChild(removeButton);

        imageGrid.appendChild(card);

    });

    const hasImages = selectedImages.length > 0;

    imagesSection.hidden = !hasImages;
    settingsSection.hidden = !hasImages;

    imageCount.textContent =
        `${selectedImages.length} of ${MAX_FILES} images selected`;

}


/* =========================================
   REMOVE SINGLE IMAGE
========================================= */

function removeImage(id) {

    const image = selectedImages.find((item) => item.id === id);

    if (image) {
        URL.revokeObjectURL(image.url);
    }

    selectedImages = selectedImages.filter((item) => item.id !== id);

    renderImages();

    showStatus("", "");

}


/* =========================================
   CLEAR ALL IMAGES
========================================= */

clearButton.addEventListener("click", () => {

    selectedImages.forEach((item) => {
        URL.revokeObjectURL(item.url);
    });

    selectedImages = [];

    renderImages();

    showStatus("", "");

});


/* =========================================
   CONVERT IMAGES TO PDF
========================================= */

convertButton.addEventListener("click", async () => {

    if (selectedImages.length === 0) {

        showStatus("Please select at least one image.", "error");
        return;

    }

    if (!window.jspdf || !window.jspdf.jsPDF) {

        showStatus(
            "The PDF library could not be loaded. Check your internet connection and refresh the page.",
            "error"
        );

        return;

    }

    const margin = Number(marginInput.value);

    if (
        !Number.isFinite(margin) ||
        margin < 0 ||
        margin > 30
    ) {

        showStatus(
            "Please enter a margin between 0 and 30 mm.",
            "error"
        );

        return;

    }

    // Sort images by their assigned PDF page number.
    const sortedImages = [...selectedImages].sort(
        (a, b) => a.pageNumber - b.pageNumber
    );

    convertButton.disabled = true;
    convertButton.textContent = "Creating PDF...";

    showStatus("Preparing your PDF document...", "info");

    try {

        const { jsPDF } = window.jspdf;

        const pageSize = pageSizeInput.value;
        const orientation = orientationInput.value;

        const pdf = new jsPDF({

            orientation: orientation,
            unit: "mm",
            format: pageSize

        });

        for (let i = 0; i < sortedImages.length; i++) {

            const item = sortedImages[i];

            showStatus(
                `Creating PDF page ${i + 1} of ${sortedImages.length}...`,
                "info"
            );

            const imageElement = await loadImage(item.url);

            if (
                !imageElement.naturalWidth ||
                !imageElement.naturalHeight
            ) {

                throw new Error(
                    `Image "${item.file.name}" has invalid dimensions.`
                );

            }

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const availableWidth = pageWidth - margin * 2;
            const availableHeight = pageHeight - margin * 2;

            if (availableWidth <= 0 || availableHeight <= 0) {

                throw new Error(
                    "The selected margin is too large for this page."
                );

            }

            // Maintain original image proportions.
            const ratio = Math.min(
                availableWidth / imageElement.naturalWidth,
                availableHeight / imageElement.naturalHeight
            );

            const imageWidth = imageElement.naturalWidth * ratio;
            const imageHeight = imageElement.naturalHeight * ratio;

            // Center image on the PDF page.
            const x = (pageWidth - imageWidth) / 2;
            const y = (pageHeight - imageHeight) / 2;

            // Create canvas with a white background.
            const canvas = document.createElement("canvas");

            canvas.width = imageElement.naturalWidth;
            canvas.height = imageElement.naturalHeight;

            const context = canvas.getContext("2d");

            if (!context) {
                throw new Error("Could not prepare an image for conversion.");
            }

            context.fillStyle = "#ffffff";

            context.fillRect(
                0,
                0,
                canvas.width,
                canvas.height
            );

            context.drawImage(
                imageElement,
                0,
                0,
                canvas.width,
                canvas.height
            );

            const imageData = canvas.toDataURL("image/jpeg", 0.95);

            // Add a new page for every image except the first.
            if (i > 0) {
                pdf.addPage(pageSize, orientation);
            }

            pdf.addImage(
                imageData,
                "JPEG",
                x,
                y,
                imageWidth,
                imageHeight
            );

        }

        pdf.save("images-to-pdf.pdf");

        showStatus(
            `PDF created successfully with ${sortedImages.length} pages!`,
            "success"
        );

    } catch (error) {

        console.error("Images to PDF error:", error);

        showStatus(
            error.message || "Something went wrong while creating the PDF.",
            "error"
        );

    } finally {

        convertButton.disabled = false;
        convertButton.textContent = "Convert to PDF";

    }

});


/* =========================================
   LOAD IMAGE
========================================= */

function loadImage(url) {

    return new Promise((resolve, reject) => {

        const image = new Image();

        image.onload = () => resolve(image);

        image.onerror = () => {

            reject(
                new Error("One of the selected images could not be loaded.")
            );

        };

        image.src = url;

    });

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

    statusMessage.className = "itp-status";

    if (type) {
        statusMessage.classList.add(`itp-${type}`);
    }

}
