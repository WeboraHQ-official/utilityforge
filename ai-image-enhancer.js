
const aieFile = document.getElementById("aieFile");

const aieSelectBtn = document.getElementById("aieSelectBtn");
const aieRemoveBtn = document.getElementById("aieRemoveBtn");
const aieEnhanceBtn = document.getElementById("aieEnhanceBtn");
const aieDownloadBtn = document.getElementById("aieDownloadBtn");

const aieUploadSection = document.getElementById("aieUploadSection");
const aieFileInfo = document.getElementById("aieFileInfo");
const aieActionSection = document.getElementById("aieActionSection");

const aieProgressSection = document.getElementById("aieProgressSection");
const aieResultSection = document.getElementById("aieResultSection");

const aieFileName = document.getElementById("aieFileName");
const aieFileSize = document.getElementById("aieFileSize");
const aieDimensions = document.getElementById("aieDimensions");

const aieOriginalPreview = document.getElementById("aieOriginalPreview");
const aieEnhancedPreview = document.getElementById("aieEnhancedPreview");

const aieOriginalSize = document.getElementById("aieOriginalSize");
const aieEnhancedSize = document.getElementById("aieEnhancedSize");

const aieProgressTitle = document.getElementById("aieProgressTitle");
const aieProgressText = document.getElementById("aieProgressText");

const aieStatus = document.getElementById("aieStatus");

const aieLightbox = document.getElementById("aieLightbox");
const aieLightboxImage = document.getElementById("aieLightboxImage");
const aieLightboxTitle = document.getElementById("aieLightboxTitle");

const aieLightboxClose = document.getElementById("aieLightboxClose");
const aieLightboxPrev = document.getElementById("aieLightboxPrev");
const aieLightboxNext = document.getElementById("aieLightboxNext");

const aieLightboxOriginal = document.getElementById("aieLightboxOriginal");
const aieLightboxEnhanced = document.getElementById("aieLightboxEnhanced");

let currentLightboxImage = 0;

let selectedFile = null;

let originalImageURL = null;
let enhancedImageURL = null;
let enhancedBlob = null;

let upscaler = null;
let upscalerReady = null;

let isProcessing = false;


// ==================================
// SETTINGS
// ==================================

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const MAX_IMAGE_DIMENSION = 4000;

const MAX_PIXELS = 12000000;

const PATCH_SIZE = 64;
const PATCH_PADDING = 4;


// ==================================
// FORMAT FILE SIZE
// ==================================

function formatFileSize(bytes) {

    if (bytes < 1024) {
        return bytes + " Bytes";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";

}


// ==================================
// SHOW STATUS
// ==================================

function showStatus(message, color = "#4ade80") {

    aieStatus.textContent = message;
    aieStatus.style.color = color;

}


// ==================================
// CLEAN UP GENERATED URLS
// ==================================

function clearURLs() {

    if (originalImageURL) {

        URL.revokeObjectURL(originalImageURL);

        originalImageURL = null;

    }

    if (enhancedImageURL) {

        URL.revokeObjectURL(enhancedImageURL);

        enhancedImageURL = null;

    }

}


// ==================================
// LOAD UPLOADED IMAGE
// ==================================

function loadImage(file) {

    return new Promise(function (resolve, reject) {

        const imageURL = URL.createObjectURL(file);

        const image = new Image();

        image.onload = function () {

            resolve({
                image: image,
                url: imageURL
            });

        };

        image.onerror = function () {

            URL.revokeObjectURL(imageURL);

            reject(new Error("Unable to load this image."));

        };

        image.src = imageURL;

    });

}


// ==================================
// SELECT IMAGE
// ==================================

aieSelectBtn.addEventListener("click", function () {

    if (!isProcessing) {
        aieFile.click();
    }

});


// ==================================
// HANDLE FILE SELECTION
// ==================================

aieFile.addEventListener("change", async function () {

    const file = aieFile.files[0];

    if (!file) {
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    // Check file type

    if (!allowedTypes.includes(file.type)) {

        showStatus(
            "Please upload a JPG, PNG or WebP image.",
            "#f87171"
        );

        aieFile.value = "";

        return;

    }


    // Check file size

    if (file.size > MAX_FILE_SIZE) {

        showStatus(
            "Image size must not exceed 10 MB.",
            "#f87171"
        );

        aieFile.value = "";

        return;

    }


    let loaded = null;

    try {

        loaded = await loadImage(file);

        const image = loaded.image;

        const totalPixels = image.width * image.height;


        // Check image dimensions

        if (
            image.width > MAX_IMAGE_DIMENSION ||
            image.height > MAX_IMAGE_DIMENSION ||
            totalPixels > MAX_PIXELS
        ) {

            URL.revokeObjectURL(loaded.url);

            loaded = null;

            showStatus(
                "Maximum supported dimensions are 4000 × 4000 pixels and 12 megapixels.",
                "#f87171"
            );

            aieFile.value = "";

            return;

        }


        // Close lightbox if open

        closeLightbox();


        // Clear previous image URLs

        clearURLs();


        // Store selected image

        selectedFile = file;

        originalImageURL = loaded.url;

        loaded = null;


        // Display file information

        aieFileName.textContent =
            "File: " + file.name;

        aieFileSize.textContent =
            "Size: " + formatFileSize(file.size);

        aieDimensions.textContent =
            "Dimensions: " +
            image.width + " × " +
            image.height + " pixels";


        // Update interface

        aieUploadSection.style.display = "none";

        aieFileInfo.style.display = "block";

        aieActionSection.style.display = "block";

        aieProgressSection.style.display = "none";

        aieResultSection.style.display = "none";


        // Display original preview

        aieOriginalPreview.src = originalImageURL;

        aieEnhancedPreview.removeAttribute("src");


        // Clear previous results

        enhancedBlob = null;

        aieOriginalSize.textContent = "";

        aieEnhancedSize.textContent = "";


        showStatus("Image uploaded successfully!");

    } catch (error) {

        if (loaded && loaded.url) {
            URL.revokeObjectURL(loaded.url);
        }

        console.error(error);

        showStatus(
            error.message || "Unable to upload this image.",
            "#f87171"
        );

        aieFile.value = "";

    }

});


// ==================================
// INITIALIZE AI MODEL
// ==================================

function initializeUpscaler() {

    // Reuse existing model initialization

    if (upscalerReady) {
        return upscalerReady;
    }


    // Check required libraries

    if (
        typeof window.Upscaler !== "function" ||
        typeof window.ESRGANMedium2x === "undefined"
    ) {

        return Promise.reject(
            new Error(
                "AI libraries could not load. Please refresh the page."
            )
        );

    }


    // Create model

    upscalerReady = (async function () {

        upscaler = new window.Upscaler({

            model: window.ESRGANMedium2x

        });


        // Warm up model for faster subsequent processing

        aieProgressTitle.textContent =
            "Preparing AI Model...";

        aieProgressText.textContent =
            "Initializing the AI model for image enhancement. Please wait.";


        await upscaler.warmup(

            {
                patchSize: PATCH_SIZE,
                padding: PATCH_PADDING
            },

            {
                awaitNextFrame: true
            }

        );


        return upscaler;

    })().catch(function (error) {

        // Allow initialization to be retried

        upscaler = null;

        upscalerReady = null;

        throw error;

    });


    return upscalerReady;

}


// ==================================
// ENHANCE IMAGE
// ==================================

aieEnhanceBtn.addEventListener("click", async function () {

    if (
        !selectedFile ||
        !originalImageURL ||
        isProcessing
    ) {

        return;

    }


    isProcessing = true;


    // Disable buttons during processing

    aieEnhanceBtn.disabled = true;

    aieSelectBtn.disabled = true;

    aieRemoveBtn.disabled = true;


    // Clear previous enhanced result

    if (enhancedImageURL) {

        URL.revokeObjectURL(enhancedImageURL);

        enhancedImageURL = null;

    }

    enhancedBlob = null;

    aieEnhancedPreview.removeAttribute("src");


    // Show processing section

    aieProgressSection.style.display = "block";

    aieResultSection.style.display = "none";


    aieProgressTitle.textContent =
        "Loading AI Model...";

    aieProgressText.textContent =
        "The AI model may take some time to download the first time.";


    showStatus("Please keep this page open while processing.");


    try {


        // Initialize and warm up AI model

        const ai = await initializeUpscaler();


        // Update progress message

        aieProgressTitle.textContent =
            "Enhancing Your Image...";

        aieProgressText.textContent =
            "AI is reconstructing image details. Please wait.";


        // Perform AI upscaling

        const enhancedSource = await ai.upscale(

            originalImageURL,

            {

                patchSize: PATCH_SIZE,

                padding: PATCH_PADDING,

                output: "base64",

                awaitNextFrame: true,


                // Processing progress

                progress: function (percent) {

                    const progress = Math.round(percent * 100);

                    aieProgressText.textContent =
                        "Enhancing image... " +
                        progress +
                        "% completed.";

                }

            }

        );


        // Convert result into a Blob

        const response = await fetch(enhancedSource);

        if (!response.ok) {

            throw new Error(
                "Unable to create enhanced image."
            );

        }


        enhancedBlob = await response.blob();


        if (!enhancedBlob.type.startsWith("image/")) {

            throw new Error(
                "AI returned an invalid image."
            );

        }


        // Create enhanced preview URL

        enhancedImageURL = URL.createObjectURL(enhancedBlob);

        aieEnhancedPreview.src = enhancedImageURL;


        // Display image sizes

        aieOriginalSize.textContent =
            "Original: " +
            formatFileSize(selectedFile.size);

        aieEnhancedSize.textContent =
            "Enhanced: " +
            formatFileSize(enhancedBlob.size);


        // Display result

        aieProgressSection.style.display = "none";

        aieResultSection.style.display = "block";


        showStatus("Image enhanced successfully!");


    } catch (error) {

        console.error(error);


        aieProgressSection.style.display = "none";


        showStatus(
            error.message ||
            "Something went wrong during enhancement.",
            "#f87171"
        );

    } finally {


        // Re-enable buttons

        isProcessing = false;

        aieEnhanceBtn.disabled = false;

        aieSelectBtn.disabled = false;

        aieRemoveBtn.disabled = false;

    }

});


// ==================================
// DOWNLOAD ENHANCED IMAGE
// ==================================

aieDownloadBtn.addEventListener("click", function () {

    if (!enhancedBlob || !enhancedImageURL) {
        return;
    }


    const link = document.createElement("a");

    link.href = enhancedImageURL;

    link.download = "ufoundtools-enhanced-image.png";


    document.body.appendChild(link);

    link.click();

    link.remove();

});


// ==================================
// RESET EVERYTHING
// ==================================

function resetTool() {

    closeLightbox();

    clearURLs();


    selectedFile = null;

    enhancedBlob = null;


    aieFile.value = "";


    aieFileInfo.style.display = "none";

    aieActionSection.style.display = "none";

    aieProgressSection.style.display = "none";

    aieResultSection.style.display = "none";

    aieUploadSection.style.display = "block";


    aieOriginalPreview.removeAttribute("src");

    aieEnhancedPreview.removeAttribute("src");


    aieOriginalSize.textContent = "";

    aieEnhancedSize.textContent = "";


    showStatus("");

}


// ==================================
// REMOVE IMAGE
// ==================================

aieRemoveBtn.addEventListener("click", function () {

    if (isProcessing) {
        return;
    }

    resetTool();

});


// ==================================
// INITIAL STATE
// ==================================

aieFileInfo.style.display = "none";

aieActionSection.style.display = "none";

aieProgressSection.style.display = "none";

aieResultSection.style.display = "none";


// ==================================
// IMAGE LIGHTBOX FUNCTIONALITY
// ==================================


// Open lightbox

function openLightbox(imageNumber) {

    if (!originalImageURL || !enhancedImageURL) {
        return;
    }


    currentLightboxImage = imageNumber;

    updateLightbox();


    aieLightbox.classList.add("active");

    document.body.style.overflow = "hidden";

}


// Update displayed image

function updateLightbox() {

    if (currentLightboxImage === 0) {

        aieLightboxImage.src = originalImageURL;

        aieLightboxTitle.textContent =
            "Original Image";

        aieLightboxOriginal.classList.add("active");

        aieLightboxEnhanced.classList.remove("active");

    } else {

        aieLightboxImage.src = enhancedImageURL;

        aieLightboxTitle.textContent =
            "AI Enhanced Image";

        aieLightboxEnhanced.classList.add("active");

        aieLightboxOriginal.classList.remove("active");

    }

}


// Close lightbox

function closeLightbox() {

    aieLightbox.classList.remove("active");

    document.body.style.overflow = "";

}


// Switch to original

aieLightboxOriginal.addEventListener("click", function () {

    currentLightboxImage = 0;

    updateLightbox();

});


// Switch to enhanced

aieLightboxEnhanced.addEventListener("click", function () {

    currentLightboxImage = 1;

    updateLightbox();

});


// Previous image

aieLightboxPrev.addEventListener("click", function () {

    currentLightboxImage =
        currentLightboxImage === 0 ? 1 : 0;

    updateLightbox();

});


// Next image

aieLightboxNext.addEventListener("click", function () {

    currentLightboxImage =
        currentLightboxImage === 0 ? 1 : 0;

    updateLightbox();

});


// Click original preview

aieOriginalPreview.addEventListener("click", function () {

    openLightbox(0);

});


// Click enhanced preview

aieEnhancedPreview.addEventListener("click", function () {

    openLightbox(1);

});


// Close button

aieLightboxClose.addEventListener("click", closeLightbox);


// Close when clicking outside image

aieLightbox.addEventListener("click", function (event) {

    if (event.target === aieLightbox) {

        closeLightbox();

    }

});


// Keyboard controls

document.addEventListener("keydown", function (event) {

    if (!aieLightbox.classList.contains("active")) {
        return;
    }


    if (event.key === "Escape") {

        closeLightbox();

    }


    if (event.key === "ArrowRight") {

        currentLightboxImage =
            currentLightboxImage === 0 ? 1 : 0;

        updateLightbox();

    }


    if (event.key === "ArrowLeft") {

        currentLightboxImage =
            currentLightboxImage === 0 ? 1 : 0;

        updateLightbox();

    }

});
