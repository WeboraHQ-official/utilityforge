
/* =========================================
   UFOUNDTOOLS — HOMEPAGE SEARCH
========================================= */

const searchInput = document.getElementById("searchInput");
const toolGrid = document.getElementById("toolGrid");
const noResults = document.getElementById("noResults");

// Individual tools from all website categories
const searchableTools = [

    // IMAGE TOOLS
    {
        name: "JPG to PNG Converter",
        link: "jpg-to-png.html",
        icon: "🖼️",
        category: "Image Tools",
        keywords: "jpg jpeg png convert image format"
    },
    {
        name: "PNG to JPG Converter",
        link: "png-to-jpg.html",
        icon: "📸",
        category: "Image Tools",
        keywords: "png jpg jpeg convert image format"
    },
    {
        name: "Image Resizer",
        link: "image-resizer.html",
        icon: "📐",
        category: "Image Tools",
        keywords: "resize image dimensions size photo"
    },
    {
        name: "WebP Converter",
        link: "webp-converter.html",
        icon: "🔄",
        category: "Image Tools",
        keywords: "webp convert image format photo"
    },
    {
        name: "Image Compressor",
        link: "image-compressor.html",
        icon: "⚡",
        category: "Image Tools",
        keywords: "compress image reduce file size optimize photo"
    },
    {
        name: "AI Image Enhancer",
        link: "ai-image-enhancer.html",
        icon: "✨",
        category: "AI Image Tools",
        keywords: "ai enhance image quality upscale improve resolution photo"
    },

    // PDF TOOLS
    {
        name: "Images to PDF",
        link: "images-to-pdf.html",
        icon: "🖼️",
        category: "PDF Tools",
        keywords: "image jpg png photos convert pdf"
    },
    {
        name: "PDF to Images",
        link: "pdf-to-images.html",
        icon: "📷",
        category: "PDF Tools",
        keywords: "extract convert pdf pages images jpg png"
    },
    {
        name: "Merge PDF",
        link: "merge-pdf.html",
        icon: "📑",
        category: "PDF Tools",
        keywords: "combine join multiple pdf files"
    },
    {
        name: "Split PDF",
        link: "split-pdf.html",
        icon: "✂️",
        category: "PDF Tools",
        keywords: "separate extract divide pdf pages"
    },
    {
        name: "Compress PDF",
        link: "compress-pdf.html",
        icon: "📦",
        category: "PDF Tools",
        keywords: "reduce pdf file size optimize"
    },

    // CALCULATORS
    {
        name: "Attendance Calculator",
        link: "attendance.html",
        icon: "📅",
        category: "Calculators",
        keywords: "attendance percentage classes present absent college"
    },
    {
        name: "Percentage Calculator",
        link: "percentage.html",
        icon: "📊",
        category: "Calculators",
        keywords: "percentage marks calculate increase decrease"
    },
    {
        name: "CGPA Calculator",
        link: "cgpa.html",
        icon: "🎓",
        category: "Calculators",
        keywords: "cgpa gpa grade point academic marks"
    },

    // TEXT & DEVELOPER TOOLS
    {
        name: "JSON Formatter",
        link: "json.html",
        icon: "{}",
        category: "Text & Developer Tools",
        keywords: "json format beautify validate data developer"
    },
    {
        name: "Word Counter",
        link: "word-counter.html",
        icon: "📝",
        category: "Text & Developer Tools",
        keywords: "word count character sentence paragraph text"
    },
    {
        name: "Base64 Encoder / Decoder",
        link: "base64.html",
        icon: "🔐",
        category: "Text & Developer Tools",
        keywords: "base64 encode decode text developer"
    },
    {
        name: "URL Encoder / Decoder",
        link: "url-encoder.html",
        icon: "🔗",
        category: "Text & Developer Tools",
        keywords: "url encode decode link percent encoding"
    },
    {
        name: "QR Code Generator",
        link: "qr-code-generator.html",
        icon: "📱",
        category: "Text & Developer Tools",
        keywords: "qr code generate create scan website link"
    }

];


/* =========================================
   SEARCH RESULTS STYLING
========================================= */

if (searchInput && toolGrid && noResults) {

    // Create search results container
    const resultsContainer = document.createElement("div");

    resultsContainer.className = "uf-search-results";
    resultsContainer.hidden = true;

    searchInput.insertAdjacentElement("afterend", resultsContainer);

    // Add search result styles
    const searchStyles = document.createElement("style");

    searchStyles.textContent = `

        .uf-search-results {
            position: relative;
            z-index: 5;
            width: 100%;
            max-width: 1000px;
            margin: 20px auto 35px;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 15px;
        }

        .uf-search-results[hidden] {
            display: none;
        }

        .uf-search-result {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 18px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.04);
            color: inherit;
            text-decoration: none;
            transition: 0.25s ease;
        }

        .uf-search-result:hover {
            border-color: rgba(236, 72, 153, 0.6);
            background: rgba(236, 72, 153, 0.08);
            transform: translateY(-3px);
        }

        .uf-search-icon {
            font-size: 1.7rem;
            min-width: 35px;
            text-align: center;
        }

        .uf-search-info {
            display: flex;
            flex-direction: column;
            gap: 5px;
        }

        .uf-search-name {
            font-size: 1rem;
            font-weight: 600;
        }

        .uf-search-category {
            font-size: 0.8rem;
            opacity: 0.65;
        }

        @media (max-width: 600px) {

            .uf-search-results {
                grid-template-columns: 1fr;
                padding: 0 5px;
            }

        }

    `;

    document.head.appendChild(searchStyles);


    /* =========================================
       SEARCH FUNCTION
    ========================================= */

    searchInput.addEventListener("input", function () {

        const searchText = searchInput.value
            .trim()
            .toLowerCase();

        // Empty search: show original category cards
        if (searchText === "") {

            toolGrid.style.display = "";

            resultsContainer.hidden = true;
            resultsContainer.innerHTML = "";

            noResults.hidden = true;

            return;
        }

        // Hide homepage category cards during search
        toolGrid.style.display = "none";

        // Find matching individual tools
        const matchingTools = searchableTools.filter(function (tool) {

            const searchableText = (
                tool.name + " " +
                tool.category + " " +
                tool.keywords
            ).toLowerCase();

            return searchableText.includes(searchText);

        });

        // Clear previous results
        resultsContainer.innerHTML = "";

        // Show no-results message if nothing matches
        if (matchingTools.length === 0) {

            resultsContainer.hidden = true;
            noResults.hidden = false;

            return;
        }

        noResults.hidden = true;
        resultsContainer.hidden = false;

        // Create individual tool result cards
        matchingTools.forEach(function (tool) {

            const resultLink = document.createElement("a");
            resultLink.href = tool.link;
            resultLink.className = "uf-search-result";

            const icon = document.createElement("span");
            icon.className = "uf-search-icon";
            icon.textContent = tool.icon;

            const info = document.createElement("div");
            info.className = "uf-search-info";

            const name = document.createElement("span");
            name.className = "uf-search-name";
            name.textContent = tool.name;

            const category = document.createElement("span");
            category.className = "uf-search-category";
            category.textContent = tool.category;

            info.appendChild(name);
            info.appendChild(category);

            resultLink.appendChild(icon);
            resultLink.appendChild(info);

            resultsContainer.appendChild(resultLink);

        });

    });

}


/* =========================================
   UFOUNDTOOLS — PINK AMBIENT EFFECTS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Respect reduced-motion preferences
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const effectsContainer = document.createElement("div");
    effectsContainer.className = "uf-ambient-effects";

    const glow = document.createElement("div");
    glow.className = "uf-ambient-glow";

    effectsContainer.appendChild(glow);
    document.body.prepend(effectsContainer);

    // Create floating glowing particles
    const particleCount = window.innerWidth <= 600 ? 7 : 14;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement("span");
        particle.className = "uf-particle";

        particle.style.left = Math.random() * 100 + "vw";
        particle.style.top = Math.random() * 100 + "vh";
        particle.style.animationDuration = (3 + Math.random() * 5) + "s";
        particle.style.animationDelay = (Math.random() * 5) + "s";

        effectsContainer.appendChild(particle);
    }

    // Create softly falling pink petals
    function createPetal() {
        const petal = document.createElement("span");
        petal.className = "uf-petal";

        petal.style.left = Math.random() * 100 + "vw";
        petal.style.animationDuration = (3 + Math.random() * 4) + "s";
        petal.style.animationDelay = "0s";

        effectsContainer.appendChild(petal);

        petal.addEventListener("animationend", function () {
            petal.remove();
        });
    }

    // Start with a few petals
    for (let i = 0; i < 5; i++) {
        setTimeout(createPetal, i * 700);
    }

    // Continue creating petals gently
    const petalInterval = window.innerWidth <= 600 ? 1800 : 1100;

    setInterval(createPetal, petalInterval);

});
