
/* =========================================
   UFOUNDTOOLS — HOMEPAGE SEARCH
========================================= */

const searchInput = document.getElementById("searchInput");
const toolCards = document.querySelectorAll(".tool-card");
const noResults = document.getElementById("noResults");

if (searchInput && noResults) {
    searchInput.addEventListener("input", function () {
        const searchText = searchInput.value.toLowerCase();
        let visibleCount = 0;

        toolCards.forEach(function (card) {
            const toolName = card.innerText.toLowerCase();

            if (toolName.includes(searchText)) {
                card.style.display = "block";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        noResults.hidden = visibleCount !== 0;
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
