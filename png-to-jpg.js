
/* =========================================
   UFOUNDTOOLS — PNG TO JPG CONVERTER
========================================= */

const pngInput = document.getElementById("pngInput");
const imagePreview = document.getElementById("imagePreview");
const convertBtn = document.getElementById("convertBtn");
const conversionStatus = document.getElementById("conversionStatus");

let selectedImage = null;

// IMAGE SELECTION
pngInput.addEventListener("change", function () {

    const file = pngInput.files[0];

    if (!file) return;

    if (file.type !== "image/png") {
        conversionStatus.textContent = "Please select a valid PNG image.";
        pngInput.value = "";
        convertBtn.disabled = true;
        return;
    }

    selectedImage = file;

    const imageURL = URL.createObjectURL(file);

    imagePreview.innerHTML = "";

    const previewImage = document.createElement("img");
    previewImage.src = imageURL;
    previewImage.alt = "Selected PNG image preview";

    imagePreview.appendChild(previewImage);

    convertBtn.disabled = false;
    conversionStatus.textContent = "Image selected successfully!";

});

// CONVERT PNG TO JPG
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

        // JPG does not support transparency.
        // Fill transparent areas with white.
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.drawImage(image, 0, 0);

        canvas.toBlob(function (blob) {

            if (!blob) {
                conversionStatus.textContent = "Conversion failed. Please try another image.";
                URL.revokeObjectURL(imageURL);
                return;
            }

            const downloadURL = URL.createObjectURL(blob);

            const link = document.createElement("a");

            const originalName = selectedImage.name.replace(/\.[^/.]+$/, "");

            link.href = downloadURL;
            link.download = originalName + ".jpg";

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            conversionStatus.textContent = "Successfully converted! Your JPG is downloading.";

            URL.revokeObjectURL(downloadURL);
            URL.revokeObjectURL(imageURL);

        }, "image/jpeg", 0.92);

    };

    image.onerror = function () {
        conversionStatus.textContent = "Unable to load this image. Please try another file.";
        URL.revokeObjectURL(imageURL);
    };

    image.src = imageURL;

});
