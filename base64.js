
/* =========================================
   UFOUNDTOOLS — BASE64 ENCODER / DECODER
========================================= */

const b64Input = document.getElementById("b64Input");
const b64Output = document.getElementById("b64Output");

const b64EncodeBtn = document.getElementById("b64EncodeBtn");
const b64DecodeBtn = document.getElementById("b64DecodeBtn");

const b64CopyBtn = document.getElementById("b64CopyBtn");
const b64ClearBtn = document.getElementById("b64ClearBtn");

const b64InputCount = document.getElementById("b64InputCount");
const b64OutputCount = document.getElementById("b64OutputCount");

const b64Status = document.getElementById("b64Status");


/* =========================================
   CHARACTER COUNTER
========================================= */

function b64UpdateCount() {

    b64InputCount.textContent =
        Array.from(b64Input.value).length.toLocaleString() + " characters";

    b64OutputCount.textContent =
        Array.from(b64Output.value).length.toLocaleString() + " characters";

}

b64Input.addEventListener("input", b64UpdateCount);


/* =========================================
   SHOW STATUS
========================================= */

function b64ShowStatus(message, isError = false) {

    b64Status.textContent = message;

    b64Status.classList.toggle("error", isError);

}


/* =========================================
   ENCODE TEXT TO BASE64
========================================= */

function b64Encode(text) {

    // Convert Unicode text into UTF-8 bytes.
    const bytes = new TextEncoder().encode(text);

    // Convert bytes into a binary string.
    let binary = "";

    bytes.forEach(byte => {
        binary += String.fromCharCode(byte);
    });

    // Convert binary string into Base64.
    return btoa(binary);

}


b64EncodeBtn.addEventListener("click", () => {

    const text = b64Input.value;

    if (!text) {

        b64ShowStatus("Please enter some text to encode.", true);
        return;

    }

    try {

        b64Output.value = b64Encode(text);

        b64UpdateCount();

        b64ShowStatus("Text successfully encoded!");

    } catch (error) {

        console.error(error);

        b64ShowStatus("Unable to encode this text.", true);

    }

});


/* =========================================
   DECODE BASE64 TO TEXT
========================================= */

function b64Decode(base64) {

    // Remove whitespace and support URL-safe Base64.
    let cleaned = base64
        .replace(/\s/g, "")
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    // Reject invalid Base64 characters.
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
        throw new Error("Invalid Base64 characters.");
    }

    // Base64 cannot have a length remainder of 1.
    if (cleaned.length % 4 === 1) {
        throw new Error("Invalid Base64 length.");
    }

    // Restore missing padding.
    cleaned = cleaned.replace(/=+$/, "");

    cleaned += "=".repeat((4 - cleaned.length % 4) % 4);

    const binary = atob(cleaned);

    // Convert binary string into UTF-8 bytes.
    const bytes = Uint8Array.from(
        binary,
        character => character.charCodeAt(0)
    );

    // Decode UTF-8 text.
    return new TextDecoder("utf-8", {
        fatal: true
    }).decode(bytes);

}


b64DecodeBtn.addEventListener("click", () => {

    const text = b64Input.value.trim();

    if (!text) {

        b64ShowStatus("Please enter a Base64 string to decode.", true);
        return;

    }

    try {

        b64Output.value = b64Decode(text);

        b64UpdateCount();

        b64ShowStatus("Base64 successfully decoded!");

    } catch (error) {

        console.error(error);

        b64Output.value = "";

        b64UpdateCount();

        b64ShowStatus(
            "Invalid Base64 input or unsupported text encoding.",
            true
        );

    }

});


/* =========================================
   COPY RESULT
========================================= */

b64CopyBtn.addEventListener("click", async () => {

    if (!b64Output.value) {

        b64ShowStatus("There is no result to copy.", true);
        return;

    }

    try {

        await navigator.clipboard.writeText(b64Output.value);

        b64ShowStatus("Result copied successfully!");

    } catch (error) {

        b64Output.focus();
        b64Output.select();

        const copied = document.execCommand("copy");

        b64ShowStatus(
            copied
                ? "Result copied successfully!"
                : "Unable to copy. Please copy manually.",
            !copied
        );

    }

});


/* =========================================
   CLEAR INPUT AND OUTPUT
========================================= */

b64ClearBtn.addEventListener("click", () => {

    b64Input.value = "";
    b64Output.value = "";

    b64UpdateCount();

    b64ShowStatus("Input and output cleared.");

    b64Input.focus();

});


/* =========================================
   INITIALIZE
========================================= */

b64UpdateCount();
