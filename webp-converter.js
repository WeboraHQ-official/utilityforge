
/* =========================================
   UFOUNDTOOLS — WEBP CONVERTER
========================================= */

const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const imageQuality = document.getElementById("imageQuality");
const qualityValue = document.getElementById("qualityValue");
const convertBtn = document.getElementById("convertBtn");
const conversionStatus = document.getElementById("conversionStatus");

let selectedImage = null;
let previewURL = null;

// UPDATE QUALITY VALUE
imageQuality.addEventListener("input", function () {

    qualityValue.textContent = imageQuality.value + "%";

});

// IMAGE SELECTION
imageInput.addEventListener("change", function () {

    const file = imageInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        conversionStatus.textContent = "Please select a valid image.";
        imageInput.value = "";
        convertBtn.disabled = true;
        return;
    }

    selectedImage = file;

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }

    previewURL = URL.createObjectURL(file);

    const previewImage = document.createElement("img");

    previewImage.src = previewURL;
    previewImage.alt = "Selected image preview";

    imagePreview.innerHTML = "";
    imagePreview.appendChild(previewImage);

    convertBtn.disabled = false;

    conversionStatus.textContent = "Image selected successfully!";

});

// CONVERT TO WEBP
convertBtn.addEventListener("click", function () {

    if (!selectedImage) return;

    conversionStatus.textContent = "Converting your image...";

    const image = new Image();
    const imageURL = URL.createObjectURL(selectedImage);

    image.onload = function () {

        const canvas = document.createElement("canvas");

        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        const context = canvas.getContext("2d");

        context.drawImage(image, 0, 0);

        const quality = Number(imageQuality.value) / 100;

        canvas.toBlob(function (blob) {

            if (!blob) {
                conversionStatus.textContent =
                    "Conversion failed. Please try another image.";

                URL.revokeObjectURL(imageURL);
                return;
            }

            // Verify browser actually produced WebP.
            if (blob.type !== "image/webp") {
                conversionStatus.textContent =
                    "Your browser does not support WebP conversion.";

                URL.revokeObjectURL(imageURL);
                return;
            }

            const downloadURL = URL.createObjectURL(blob);

            const link = document.createElement("a");

            const originalName = selectedImage.name.replace(/\.[^/.]+$/, "");

            link.href = downloadURL;
            link.download = originalName + ".webp";

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            const originalSize = selectedImage.size;
            const convertedSize = blob.size;

            const difference = originalSize - convertedSize;

            let resultMessage = "Successfully converted to WebP!";

            if (difference > 0) {
                const reduction = (
                    (difference / originalSize) * 100
                ).toFixed(1);

                resultMessage += ` File size reduced by ${reduction}%.`;
            } else if (difference < 0) {
                resultMessage += " The WebP file is larger than the original.";
            } else {
                resultMessage += " File size remained unchanged.";
            }

            conversionStatus.textContent = resultMessage;

            URL.revokeObjectURL(downloadURL);
            URL.revokeObjectURL(imageURL);

        }, "image/webp", quality);

    };

    image.onerror = function () {

        conversionStatus.textContent =
            "Unable to process this image. Please try another file.";

        URL.revokeObjectURL(imageURL);

    };

    image.src = imageURL;

});
