
/* =========================================
   UFOUNDTOOLS — IMAGE RESIZER
========================================= */

const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");

const imageWidth = document.getElementById("imageWidth");
const imageHeight = document.getElementById("imageHeight");

const maintainRatio = document.getElementById("maintainRatio");
const resizeBtn = document.getElementById("resizeBtn");
const conversionStatus = document.getElementById("conversionStatus");

let selectedImage = null;
let originalWidth = 0;
let originalHeight = 0;
let aspectRatio = 1;
let previewURL = null;

// IMAGE SELECTION
imageInput.addEventListener("change", function () {

    const file = imageInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        conversionStatus.textContent = "Please select a valid image.";
        return;
    }

    selectedImage = file;

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }

    previewURL = URL.createObjectURL(file);

    const image = new Image();

    image.onload = function () {

        originalWidth = image.naturalWidth;
        originalHeight = image.naturalHeight;

        aspectRatio = originalWidth / originalHeight;

        imageWidth.value = originalWidth;
        imageHeight.value = originalHeight;

        imagePreview.innerHTML = "";

        const previewImage = document.createElement("img");
        previewImage.src = previewURL;
        previewImage.alt = "Selected image preview";

        imagePreview.appendChild(previewImage);

        resizeBtn.disabled = false;

        conversionStatus.textContent =
            `Original dimensions: ${originalWidth} × ${originalHeight} pixels`;

    };

    image.onerror = function () {
        conversionStatus.textContent = "Unable to load this image.";
        resizeBtn.disabled = true;
    };

    image.src = previewURL;

});

// UPDATE HEIGHT WHEN WIDTH CHANGES
imageWidth.addEventListener("input", function () {

    if (!maintainRatio.checked || !originalWidth) return;

    const width = Number(imageWidth.value);

    if (width > 0) {
        imageHeight.value = Math.round(width / aspectRatio);
    }

});

// UPDATE WIDTH WHEN HEIGHT CHANGES
imageHeight.addEventListener("input", function () {

    if (!maintainRatio.checked || !originalHeight) return;

    const height = Number(imageHeight.value);

    if (height > 0) {
        imageWidth.value = Math.round(height * aspectRatio);
    }

});

// RESIZE IMAGE
resizeBtn.addEventListener("click", function () {

    if (!selectedImage) return;

    const width = Number(imageWidth.value);
    const height = Number(imageHeight.value);

    if (!Number.isInteger(width) || !Number.isInteger(height) ||
        width < 1 || height < 1) {

        conversionStatus.textContent =
            "Please enter valid width and height values.";

        return;
    }

    if (width > 12000 || height > 12000) {
        conversionStatus.textContent =
            "Maximum supported dimension is 12000 pixels.";

        return;
    }

    conversionStatus.textContent = "Resizing your image...";

    const image = new Image();
    const imageURL = URL.createObjectURL(selectedImage);

    image.onload = function () {

        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        context.drawImage(image, 0, 0, width, height);

        const outputType = selectedImage.type === "image/jpeg"
            ? "image/jpeg"
            : "image/png";

        canvas.toBlob(function (blob) {

            if (!blob) {
                conversionStatus.textContent =
                    "Resizing failed. Please try another image.";

                URL.revokeObjectURL(imageURL);
                return;
            }

            const downloadURL = URL.createObjectURL(blob);

            const link = document.createElement("a");

            const originalName = selectedImage.name.replace(/\.[^/.]+$/, "");

            const extension = outputType === "image/jpeg" ? "jpg" : "png";

            link.href = downloadURL;
            link.download = `${originalName}-resized.${extension}`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            conversionStatus.textContent =
                `Successfully resized to ${width} × ${height} pixels!`;

            URL.revokeObjectURL(downloadURL);
            URL.revokeObjectURL(imageURL);

        }, outputType, 0.92);

    };

    image.onerror = function () {

        conversionStatus.textContent =
            "Unable to process this image.";

        URL.revokeObjectURL(imageURL);

    };

    image.src = imageURL;

});
