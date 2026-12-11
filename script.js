const searchInput = document.getElementById("searchInput");

const toolCards = document.querySelectorAll(".tool-card");

const noResults = document.getElementById("noResults");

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