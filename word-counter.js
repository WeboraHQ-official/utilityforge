
/* =========================================
   UFOUNDTOOLS — WORD COUNTER
========================================= */

const wcTextInput = document.getElementById("wcTextInput");

const wcWords = document.getElementById("wcWords");
const wcCharacters = document.getElementById("wcCharacters");
const wcCharactersNoSpaces = document.getElementById("wcCharactersNoSpaces");
const wcSentences = document.getElementById("wcSentences");
const wcParagraphs = document.getElementById("wcParagraphs");
const wcReadingTime = document.getElementById("wcReadingTime");

const wcCopyBtn = document.getElementById("wcCopyBtn");
const wcClearBtn = document.getElementById("wcClearBtn");

const wcInputStatus = document.getElementById("wcInputStatus");
const wcStatus = document.getElementById("wcStatus");


/* =========================================
   COUNT WORDS
========================================= */

function wcCountWords(text) {

    if (!text.trim()) return 0;

    if (typeof Intl.Segmenter !== "undefined") {

        const segmenter = new Intl.Segmenter(undefined, {
            granularity: "word"
        });

        let count = 0;

        for (const segment of segmenter.segment(text)) {

            if (segment.isWordLike) {
                count++;
            }

        }

        return count;

    }

    // Fallback for older browsers
    const matches = text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu);

    return matches ? matches.length : 0;
}


/* =========================================
   COUNT SENTENCES
========================================= */

function wcCountSentences(text) {

    if (!text.trim()) return 0;

    if (typeof Intl.Segmenter !== "undefined") {

        const segmenter = new Intl.Segmenter(undefined, {
            granularity: "sentence"
        });

        let count = 0;

        for (const segment of segmenter.segment(text)) {

            if (segment.segment.trim()) {
                count++;
            }

        }

        return count;

    }

    // Fallback for older browsers
    const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g);

    return sentences
        ? sentences.filter(sentence => sentence.trim()).length
        : 0;
}


/* =========================================
   COUNT PARAGRAPHS
========================================= */

function wcCountParagraphs(text) {

    if (!text.trim()) return 0;

    return text
        .trim()
        .split(/\n\s*\n/)
        .filter(paragraph => paragraph.trim().length > 0)
        .length;
}


/* =========================================
   UPDATE STATISTICS
========================================= */

function wcUpdateStats() {

    const text = wcTextInput.value;

    const words = wcCountWords(text);

    // Array.from counts Unicode code points,
    // including emoji more accurately than string.length.
    const characters = Array.from(text).length;

    const charactersNoSpaces = Array.from(
        text.replace(/\s/g, "")
    ).length;

    const sentences = wcCountSentences(text);
    const paragraphs = wcCountParagraphs(text);

    // Average reading speed: 200 words per minute.
    const readingMinutes = words === 0
        ? 0
        : Math.ceil(words / 200);

    wcWords.textContent = words.toLocaleString();
    wcCharacters.textContent = characters.toLocaleString();

    wcCharactersNoSpaces.textContent =
        charactersNoSpaces.toLocaleString();

    wcSentences.textContent = sentences.toLocaleString();
    wcParagraphs.textContent = paragraphs.toLocaleString();

    wcReadingTime.textContent =
        readingMinutes + (readingMinutes === 1 ? " min" : " min");

    if (text.trim()) {

        wcInputStatus.textContent = "Text statistics updated.";

    } else {

        wcInputStatus.textContent =
            "Start typing to see your statistics.";

    }

}


/* =========================================
   LIVE COUNTING
========================================= */

wcTextInput.addEventListener("input", wcUpdateStats);


/* =========================================
   COPY TEXT
========================================= */

wcCopyBtn.addEventListener("click", async () => {

    const text = wcTextInput.value;

    if (!text.trim()) {

        wcStatus.textContent = "There is no text to copy.";
        return;

    }

    try {

        await navigator.clipboard.writeText(text);

        wcStatus.textContent = "Text copied successfully!";

    } catch (error) {

        // Fallback for browsers where Clipboard API is unavailable.
        wcTextInput.focus();
        wcTextInput.select();

        const copied = document.execCommand("copy");

        wcStatus.textContent = copied
            ? "Text copied successfully!"
            : "Unable to copy text. Please copy it manually.";

    }

    setTimeout(() => {
        wcStatus.textContent = "";
    }, 2500);

});


/* =========================================
   CLEAR TEXT
========================================= */

wcClearBtn.addEventListener("click", () => {

    wcTextInput.value = "";

    wcUpdateStats();

    wcStatus.textContent = "Text cleared.";

    wcTextInput.focus();

    setTimeout(() => {
        wcStatus.textContent = "";
    }, 2000);

});


/* =========================================
   INITIALIZE
========================================= */

wcUpdateStats();
