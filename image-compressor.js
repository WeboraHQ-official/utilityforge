
const imageInput = document.getElementById("imageInput");
const uploadButton = document.getElementById("uploadButton");
const uploadArea = document.getElementById("uploadArea");
const editorSection = document.getElementById("editorSection");

const originalImage = document.getElementById("originalImage");
const compressedImage = document.getElementById("compressedImage");
const imageDetails = document.getElementById("imageDetails");

const qualitySlider = document.getElementById("qualitySlider");
const qualityValue = document.getElementById("qualityValue");
const outputFormat = document.getElementById("outputFormat");

const imageWidth = document.getElementById("imageWidth");
const imageHeight = document.getElementById("imageHeight");
const maintainRatio = document.getElementById("maintainRatio");

const compressButton = document.getElementById("compressButton");
const resetButton = document.getElementById("resetButton");
const downloadButton = document.getElementById("downloadButton");

const resultSection = document.getElementById("resultSection");
const originalSize = document.getElementById("originalSize");
const compressedSize = document.getElementById("compressedSize");
const savedPercentage = document.getElementById("savedPercentage");
const statusMessage = document.getElementById("statusMessage");
const originalDimensions = document.getElementById("originalDimensions");
const compressedDimensions = document.getElementById("compressedDimensions");

let selectedFile = null;
let originalObjectURL = null;
let compressedObjectURL = null;
let compressedBlob = null;

let originalWidth = 0;
let originalHeight = 0;

// Format file sizes
function formatSize(bytes) {
    if (bytes < 1024) {
        return bytes + " B";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

// Release previous preview URLs
function releasePreviewURLs() {
    if (originalObjectURL) {
        URL.revokeObjectURL(originalObjectURL);
        originalObjectURL = null;
    }

    if (compressedObjectURL) {
        URL.revokeObjectURL(compressedObjectURL);
        compressedObjectURL = null;
    }
}

// Open file selector
uploadButton.addEventListener("click", () => {
    imageInput.click();
});

// Handle image selection
imageInput.addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (file) {
        loadImage(file);
    }
});

// Load selected image
function loadImage(file) {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        statusMessage.textContent =
            "Please select a JPG, PNG or WebP image.";
        return;
    }

    if (file.size > 25 * 1024 * 1024) {
        statusMessage.textContent =
            "Please select an image smaller than 25 MB.";
        return;
    }

    releasePreviewURLs();

    selectedFile = file;
    compressedBlob = null;

    originalObjectURL = URL.createObjectURL(file);

    originalImage.onload = () => {
        originalWidth = originalImage.naturalWidth;
        originalHeight = originalImage.naturalHeight;

        imageWidth.value = originalWidth;
        imageHeight.value = originalHeight;

        imageDetails.textContent =
            `${originalWidth} × ${originalHeight} pixels | ${formatSize(file.size)}`;

        originalSize.textContent = formatSize(file.size);

        editorSection.hidden = false;
        resultSection.hidden = true;

        statusMessage.textContent = "";
    };

    originalImage.src = originalObjectURL;
}

// Drag and drop
uploadArea.addEventListener("dragover", (event) => {
    event.preventDefault();
    uploadArea.classList.add("drag-over");
});

uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("drag-over");
});

uploadArea.addEventListener("drop", (event) => {
    event.preventDefault();
    uploadArea.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (file) {
        loadImage(file);
        imageInput.value = "";
    }
});

// Quality slider
qualitySlider.addEventListener("input", () => {
    qualityValue.textContent = qualitySlider.value + "%";
});

// Maintain aspect ratio
imageWidth.addEventListener("input", () => {
    if (maintainRatio.checked && originalWidth > 0) {
        const width = Number(imageWidth.value);

        if (width > 0) {
            imageHeight.value = Math.round(
                width * originalHeight / originalWidth
            );
        }
    }
});

imageHeight.addEventListener("input", () => {
    if (maintainRatio.checked && originalHeight > 0) {
        const height = Number(imageHeight.value);

        if (height > 0) {
            imageWidth.value = Math.round(
                height * originalWidth / originalHeight
            );
        }
    }
});

// Compress image
compressButton.addEventListener("click", () => {
    if (!selectedFile || !originalImage.complete) {
        statusMessage.textContent = "Please select an image first.";
        return;
    }

    const width = Number(imageWidth.value);
    const height = Number(imageHeight.value);

    if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 1 ||
        height < 1
    ) {
        statusMessage.textContent =
            "Please enter valid image dimensions.";
        return;
    }

    if (width > 10000 || height > 10000 ||
        width * height > 40000000) {
        statusMessage.textContent =
            "The requested dimensions are too large.";
        return;
    }

    statusMessage.textContent = "Compressing image...";
    compressButton.disabled = true;

    try {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        canvas.width = width;
        canvas.height = height;

        if (!context) {
            throw new Error("Canvas is not supported.");
        }

        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";

        // Fill white background for JPG transparency handling
        const format = outputFormat.value;

        if (format === "image/jpeg") {
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, width, height);
        }

        context.drawImage(
            originalImage,
            0,
            0,
            width,
            height
        );

        const quality = Number(qualitySlider.value) / 100;

        canvas.toBlob((blob) => {
            canvas.width = 0;
            canvas.height = 0;

            if (!blob) {
                statusMessage.textContent =
                    "Compression failed. Try another format.";
                compressButton.disabled = false;
                return;
            }

            compressedBlob = blob;

            if (compressedObjectURL) {
                URL.revokeObjectURL(compressedObjectURL);
            }

            compressedObjectURL = URL.createObjectURL(blob);

            compressedImage.src = compressedObjectURL;

            compressedSize.textContent = formatSize(blob.size);
            originalDimensions.textContent =
                `${originalWidth} × ${originalHeight} px`;

            compressedDimensions.textContent =
                `${width} × ${height} px`;

            const saved = (
                (selectedFile.size - blob.size) /
                selectedFile.size
            ) * 100;

            // Remove the previous result style
            savedPercentage.classList.remove(
                "saved",
                "increased",
                "unchanged"
            );

            const compressionMessage =
                document.getElementById("compressionMessage");

            if (saved > 0.01) {

                savedPercentage.textContent =
                    saved.toFixed(2) + "% smaller";

                savedPercentage.classList.add("saved");

                compressionMessage.textContent =
                    `Great! Your image is ${saved.toFixed(2)}% smaller. ` +
                    `You saved ${formatSize(selectedFile.size - blob.size)}.`;

            } else if (saved < -0.01) {

                const increase = Math.abs(saved);

                savedPercentage.textContent =
                    increase.toFixed(2) + "% larger";

                savedPercentage.classList.add("increased");

                compressionMessage.textContent =
                    `The output file is ${increase.toFixed(2)}% larger. ` +
                    `Try a lower quality setting or another output format.`;

            } else {

                savedPercentage.textContent = "Almost unchanged";

                savedPercentage.classList.add("unchanged");

                compressionMessage.textContent =
                    "The output file is almost the same size as the original.";
            }

            resultSection.hidden = false;

            statusMessage.textContent =
                "Image processed successfully!";

            compressButton.disabled = false;

        }, format, format === "image/png" ? undefined : quality);

    } catch (error) {
        console.error(error);

        statusMessage.textContent =
            "Something went wrong while processing the image.";

        compressButton.disabled = false;
    }
});

// Download compressed image
downloadButton.addEventListener("click", () => {
    if (!compressedBlob) {
        statusMessage.textContent =
            "Please compress an image first.";
        return;
    }

    const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    }[compressedBlob.type] || "png";

    const link = document.createElement("a");

    link.href = compressedObjectURL;
    link.download = `utilityforge-compressed.${extension}`;

    link.click();
});

// Reset everything
resetButton.addEventListener("click", () => {
    releasePreviewURLs();

    selectedFile = null;
    compressedBlob = null;

    imageInput.value = "";

    editorSection.hidden = true;
    resultSection.hidden = true;

    qualitySlider.value = 80;
    qualityValue.textContent = "80%";

    outputFormat.value = "image/jpeg";

    imageWidth.value = "";
    imageHeight.value = "";

    maintainRatio.checked = true;

    statusMessage.textContent = "";
    comparisonSlider.value = 50;
    comparisonSlider.disabled = true;
    updateComparison(50);
});

// Clean up preview URLs when leaving the page
window.addEventListener("pagehide", releasePreviewURLs);

// ==========================================
// BEFORE / AFTER COMPARISON SLIDER
// ==========================================

const comparisonSlider = document.getElementById("comparisonSlider");
const comparisonAfter = document.getElementById("comparisonAfter");
const comparisonDivider = document.getElementById("comparisonDivider");
const comparisonStage = document.getElementById("comparisonStage");

// Keep preview dimensions proportional to the original image
originalImage.addEventListener("load", () => {
    comparisonStage.style.aspectRatio =
        `${originalImage.naturalWidth} / ${originalImage.naturalHeight}`;

    comparisonSlider.value = 50;
    comparisonSlider.disabled = true;

    comparisonAfter.style.clipPath = "inset(0 0 0 50%)";
    comparisonDivider.style.left = "50%";
});

// Update comparison position
function updateComparison(value) {
    comparisonAfter.style.clipPath =
        `inset(0 0 0 ${value}%)`;

    comparisonDivider.style.left = `${value}%`;
}

// Listen to slider movement
comparisonSlider.addEventListener("input", () => {
    updateComparison(Number(comparisonSlider.value));
});

// Enable comparison when compressed image is ready
compressedImage.addEventListener("load", () => {
    comparisonSlider.disabled = false;
    comparisonSlider.value = 50;
    updateComparison(50);
});

// ==========================================
// DRAGGABLE CENTER COMPARISON DIVIDER
// ==========================================

let isDraggingDivider = false;

function setComparisonFromPointer(event) {
    const rect = comparisonStage.getBoundingClientRect();

    let position =
        ((event.clientX - rect.left) / rect.width) * 100;

    position = Math.max(0, Math.min(100, position));

    comparisonSlider.value = position;
    updateComparison(position);
}

// Start dragging from the central divider
comparisonDivider.addEventListener("pointerdown", (event) => {
    if (comparisonSlider.disabled) return;

    isDraggingDivider = true;

    comparisonDivider.setPointerCapture(event.pointerId);

    setComparisonFromPointer(event);
});

// Move the divider
comparisonDivider.addEventListener("pointermove", (event) => {
    if (!isDraggingDivider) return;

    setComparisonFromPointer(event);
});

// Stop dragging
comparisonDivider.addEventListener("pointerup", () => {
    isDraggingDivider = false;
});

comparisonDivider.addEventListener("pointercancel", () => {
    isDraggingDivider = false;
});
