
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
const compressionMessage = document.getElementById("compressionMessage");
const statusMessage = document.getElementById("statusMessage");

const originalDimensions = document.getElementById("originalDimensions");
const compressedDimensions = document.getElementById("compressedDimensions");

const comparisonSlider = document.getElementById("comparisonSlider");
const comparisonAfter = document.getElementById("comparisonAfter");
const comparisonDivider = document.getElementById("comparisonDivider");
const comparisonStage = document.getElementById("comparisonStage");

let selectedFile = null;

let originalObjectURL = null;
let compressedObjectURL = null;
let compressedBlob = null;

let originalWidth = 0;
let originalHeight = 0;

let isDraggingDivider = false;
let loadRequestId = 0;
let compressionRequestId = 0;


// ==========================================
// FILE SIZE FORMATTER
// ==========================================

function formatSize(bytes) {
    if (bytes < 1024) {
        return bytes + " B";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}


// ==========================================
// OBJECT URL MANAGEMENT
// ==========================================

function releaseOriginalURL() {
    if (originalObjectURL) {
        URL.revokeObjectURL(originalObjectURL);
        originalObjectURL = null;
    }
}

function releaseCompressedURL() {
    if (compressedObjectURL) {
        URL.revokeObjectURL(compressedObjectURL);
        compressedObjectURL = null;
    }
}

function clearCompressedResult() {
    releaseCompressedURL();

    compressedBlob = null;
    compressedImage.removeAttribute("src");

    resultSection.hidden = true;

    comparisonSlider.value = 50;
    comparisonSlider.disabled = true;

    updateComparison(50);

    savedPercentage.classList.remove(
        "saved",
        "increased",
        "unchanged"
    );
}


// ==========================================
// FILE SELECTION
// ==========================================

uploadButton.addEventListener("click", () => {
    imageInput.click();
});

imageInput.addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (file) {
        loadImage(file);
    }
});

function loadImage(file) {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        statusMessage.textContent =
            "Please select a valid JPG, PNG or WebP image.";

        imageInput.value = "";
        return;
    }

    if (file.size === 0) {
        statusMessage.textContent =
            "This image file is empty or invalid.";

        imageInput.value = "";
        return;
    }

    if (file.size > 25 * 1024 * 1024) {
        statusMessage.textContent =
            "Please select an image smaller than 25 MB.";

        imageInput.value = "";
        return;
    }

    const requestId = ++loadRequestId;

    compressButton.disabled = false;

    clearCompressedResult();

    releaseOriginalURL();

    selectedFile = null;
    originalWidth = 0;
    originalHeight = 0;

    editorSection.hidden = true;

    statusMessage.textContent = "Loading image...";

    const newURL = URL.createObjectURL(file);

    originalImage.onload = () => {

        if (requestId !== loadRequestId) {
            return;
        }

        selectedFile = file;

        originalWidth = originalImage.naturalWidth;
        originalHeight = originalImage.naturalHeight;

        if (!originalWidth || !originalHeight) {
            handleImageError(requestId);
            return;
        }

        imageWidth.value = originalWidth;
        imageHeight.value = originalHeight;

        originalSize.textContent = formatSize(file.size);

        originalDimensions.textContent =
            `${originalWidth} × ${originalHeight} px`;

        imageDetails.textContent =
            `${originalWidth} × ${originalHeight} pixels | ${formatSize(file.size)}`;

        comparisonStage.style.aspectRatio =
            `${originalWidth} / ${originalHeight}`;

        comparisonSlider.value = 50;
        comparisonSlider.disabled = true;

        updateComparison(50);

        editorSection.hidden = false;

        statusMessage.textContent = "";
    };

    originalImage.onerror = () => {
        if (requestId === loadRequestId) {
            URL.revokeObjectURL(newURL);
            handleImageError(requestId);
        }
    };

    originalObjectURL = newURL;
    originalImage.src = newURL;
}

function handleImageError(requestId) {

    if (requestId !== loadRequestId) {
        return;
    }

    releaseOriginalURL();
    clearCompressedResult();

    selectedFile = null;

    originalWidth = 0;
    originalHeight = 0;

    originalImage.removeAttribute("src");

    editorSection.hidden = true;

    statusMessage.textContent =
        "Unable to load this image. Please try another file.";

    imageInput.value = "";
}


// ==========================================
// DRAG AND DROP
// ==========================================

uploadArea.addEventListener("dragover", (event) => {
    event.preventDefault();
    uploadArea.classList.add("drag-over");
});

uploadArea.addEventListener("dragleave", (event) => {
    if (!uploadArea.contains(event.relatedTarget)) {
        uploadArea.classList.remove("drag-over");
    }
});

uploadArea.addEventListener("drop", (event) => {

    event.preventDefault();

    uploadArea.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (file) {
        imageInput.value = "";
        loadImage(file);
    }
});


// ==========================================
// QUALITY SLIDER
// ==========================================

qualitySlider.addEventListener("input", () => {
    qualityValue.textContent =
        qualitySlider.value + "%";
});


// ==========================================
// ASPECT RATIO
// ==========================================

imageWidth.addEventListener("input", () => {

    if (!maintainRatio.checked || !originalWidth) {
        return;
    }

    const width = Number(imageWidth.value);

    if (width > 0) {
        imageHeight.value = Math.round(
            width * originalHeight / originalWidth
        );
    }
});

imageHeight.addEventListener("input", () => {

    if (!maintainRatio.checked || !originalHeight) {
        return;
    }

    const height = Number(imageHeight.value);

    if (height > 0) {
        imageWidth.value = Math.round(
            height * originalWidth / originalHeight
        );
    }
});


// ==========================================
// IMAGE COMPRESSION
// ==========================================

compressButton.addEventListener("click", () => {

    if (!selectedFile || !originalImage.complete ||
        !originalImage.naturalWidth) {

        statusMessage.textContent =
            "Please select an image first.";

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

    if (
        width > 10000 ||
        height > 10000 ||
        width * height > 40000000
    ) {
        statusMessage.textContent =
            "The requested dimensions are too large.";

        return;
    }

    const requestId = ++compressionRequestId;

    compressButton.disabled = true;

    statusMessage.textContent =
        "Processing your image...";

    clearCompressedResult();

    try {

        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
            throw new Error("Canvas is not supported.");
        }

        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";

        const format = outputFormat.value;

        // JPEG does not support transparency.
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

        const quality =
            Number(qualitySlider.value) / 100;

        canvas.toBlob((blob) => {

            canvas.width = 0;
            canvas.height = 0;

            if (requestId !== compressionRequestId) {
                return;
            }

            if (!blob || blob.size === 0) {

                statusMessage.textContent =
                    "Compression failed. Please try another format.";

                compressButton.disabled = false;
                return;
            }

            // Check whether the browser actually produced
            // the requested output format.
            if (blob.type !== format) {

                statusMessage.textContent =
                    "This browser could not create the selected format. Try JPG or PNG.";

                compressButton.disabled = false;
                return;
            }

            compressedBlob = blob;

            releaseCompressedURL();

            compressedObjectURL =
                URL.createObjectURL(blob);

            compressedImage.onload = () => {

                if (requestId !== compressionRequestId) {
                    return;
                }

                showCompressionResults(
                    blob,
                    width,
                    height
                );

                compressButton.disabled = false;
            };

            compressedImage.onerror = () => {

                if (requestId !== compressionRequestId) {
                    return;
                }

                clearCompressedResult();

                statusMessage.textContent =
                    "The processed image could not be displayed.";

                compressButton.disabled = false;
            };

            compressedImage.src = compressedObjectURL;

        }, format, format === "image/png" ? undefined : quality);

    } catch (error) {

        console.error("Image compression error:", error);

        statusMessage.textContent =
            "Something went wrong. Please try again.";

        compressButton.disabled = false;
    }
});


// ==========================================
// DISPLAY COMPRESSION RESULTS
// ==========================================

function showCompressionResults(blob, width, height) {

    const originalBytes = selectedFile.size;
    const compressedBytes = blob.size;

    compressedSize.textContent =
        formatSize(compressedBytes);

    originalDimensions.textContent =
        `${originalWidth} × ${originalHeight} px`;

    compressedDimensions.textContent =
        `${width} × ${height} px`;

    const saved =
        ((originalBytes - compressedBytes) / originalBytes) * 100;

    savedPercentage.classList.remove(
        "saved",
        "increased",
        "unchanged"
    );

    if (saved > 0.01) {

        savedPercentage.textContent =
            saved.toFixed(2) + "% smaller";

        savedPercentage.classList.add("saved");

        compressionMessage.textContent =
            `Great! Your image is ${saved.toFixed(2)}% smaller. ` +
            `You saved ${formatSize(originalBytes - compressedBytes)}.`;

    } else if (saved < -0.01) {

        const increase = Math.abs(saved);

        savedPercentage.textContent =
            increase.toFixed(2) + "% larger";

        savedPercentage.classList.add("increased");

        compressionMessage.textContent =
            `The output file is ${increase.toFixed(2)}% larger. ` +
            `Try a lower quality setting or another format.`;

    } else {

        savedPercentage.textContent =
            "Almost unchanged";

        savedPercentage.classList.add("unchanged");

        compressionMessage.textContent =
            "The output file is almost the same size as the original.";
    }

    resultSection.hidden = false;

    statusMessage.textContent =
        "Image processed successfully!";
}


// ==========================================
// DOWNLOAD IMAGE
// ==========================================

downloadButton.addEventListener("click", () => {

    if (!compressedBlob || !compressedObjectURL) {

        statusMessage.textContent =
            "Please compress an image first.";

        return;
    }

    const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    }[compressedBlob.type];

    if (!extension) {
        statusMessage.textContent =
            "Unsupported download format.";

        return;
    }

    const originalName = selectedFile.name.replace(/\.[^/.]+$/, "");

    const link = document.createElement("a");

    link.href = compressedObjectURL;

    link.download =
        `${originalName}-compressed.${extension}`;

    document.body.appendChild(link);

    link.click();

    link.remove();
});


// ==========================================
// RESET TOOL
// ==========================================

resetButton.addEventListener("click", () => {

    loadRequestId++;
    compressionRequestId++;

    releaseOriginalURL();
    clearCompressedResult();

    selectedFile = null;

    originalWidth = 0;
    originalHeight = 0;

    imageInput.value = "";

    originalImage.removeAttribute("src");

    compressedImage.removeAttribute("src");

    editorSection.hidden = true;
    resultSection.hidden = true;

    qualitySlider.value = 80;
    qualityValue.textContent = "80%";

    outputFormat.value = "image/jpeg";

    imageWidth.value = "";
    imageHeight.value = "";

    maintainRatio.checked = true;

    comparisonSlider.value = 50;
    comparisonSlider.disabled = true;

    comparisonStage.style.aspectRatio = "16 / 10";

    updateComparison(50);

    compressButton.disabled = false;

    statusMessage.textContent = "";
});


// ==========================================
// BEFORE / AFTER COMPARISON
// ==========================================

function updateComparison(value) {

    const position = Math.max(
        0,
        Math.min(100, Number(value))
    );

    comparisonAfter.style.clipPath =
        `inset(0 0 0 ${position}%)`;

    comparisonDivider.style.left =
        `${position}%`;
}

comparisonSlider.addEventListener("input", () => {
    updateComparison(comparisonSlider.value);
});

compressedImage.addEventListener("load", () => {

    comparisonSlider.disabled = false;

    comparisonSlider.value = 50;

    updateComparison(50);
});


// ==========================================
// DRAGGABLE COMPARISON DIVIDER
// ==========================================

function setComparisonFromPointer(event) {

    const rect =
        comparisonStage.getBoundingClientRect();

    if (!rect.width) {
        return;
    }

    let position =
        ((event.clientX - rect.left) / rect.width) * 100;

    position = Math.max(0, Math.min(100, position));

    comparisonSlider.value = position;

    updateComparison(position);
}

comparisonDivider.addEventListener("pointerdown", (event) => {

    if (comparisonSlider.disabled) {
        return;
    }

    isDraggingDivider = true;

    comparisonDivider.setPointerCapture(event.pointerId);

    setComparisonFromPointer(event);
});

comparisonDivider.addEventListener("pointermove", (event) => {

    if (!isDraggingDivider) {
        return;
    }

    setComparisonFromPointer(event);
});

comparisonDivider.addEventListener("pointerup", () => {
    isDraggingDivider = false;
});

comparisonDivider.addEventListener("pointercancel", () => {
    isDraggingDivider = false;
});


// ==========================================
// CLEANUP
// ==========================================

window.addEventListener("pagehide", () => {

    loadRequestId++;
    compressionRequestId++;

    releaseOriginalURL();
    releaseCompressedURL();
});
