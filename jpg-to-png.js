
/* =========================================
   UFOUNDTOOLS — JPG TO PNG CONVERTER
========================================= */

const jpgInput = document.getElementById("jpgInput");
const imagePreview = document.getElementById("imagePreview");
const convertBtn = document.getElementById("convertBtn");
const conversionStatus = document.getElementById("conversionStatus");

let selectedImage = null;

// IMAGE SELECTION
jpgInput.addEventListener("change", function () {

    const file = jpgInput.files[0];

    if (!file) return;

    if (!["image/jpeg"].includes(file.type)) {
        conversionStatus.textContent = "Please select a valid JPG or JPEG image.";
        jpgInput.value = "";
        convertBtn.disabled = true;
        return;
    }

    selectedImage = file;

    const imageURL = URL.createObjectURL(file);

    imagePreview.innerHTML = "";

    const previewImage = document.createElement("img");
    previewImage.src = imageURL;
    previewImage.alt = "Selected JPG image preview";

    imagePreview.appendChild(previewImage);

    convertBtn.disabled = false;
    conversionStatus.textContent = "Image selected successfully!";

});

// CONVERT JPG TO PNG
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
            link.download = originalName + ".png";

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            conversionStatus.textContent = "Successfully converted! Your PNG is downloading.";

            URL.revokeObjectURL(downloadURL);
            URL.revokeObjectURL(imageURL);

        }, "image/png");

    };

    image.onerror = function () {
        conversionStatus.textContent = "Unable to load this image. Please try another file.";
        URL.revokeObjectURL(imageURL);
    };

    image.src = imageURL;

});
