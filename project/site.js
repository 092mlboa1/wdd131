const STORAGE_KEYS = {
  savedPlaces: "kampalaUncoveredSavedPlaces",
  visitPlan: "kampalaUncoveredVisitPlan"
};

const places = [
  {
    id: "kasubi-tombs",
    name: "Kasubi Tombs",
    category: "History",
    description: "A significant cultural and spiritual site connected to the kings of Buganda. Take time to learn about its history and follow visitor guidance while on the grounds.",
    tip: "Confirm access and current visitor arrangements before you travel."
  },
  {
    id: "uganda-museum",
    name: "Uganda Museum",
    category: "Culture",
    description: "Explore exhibitions that introduce Uganda’s cultural heritage, communities, music, and natural history in one place.",
    tip: "Check the museum’s current hours and exhibition information before your visit."
  },
  {
    id: "bahai-temple",
    name: "Bahá’í House of Worship",
    category: "Worship",
    description: "Visit a peaceful house of worship and landscaped gardens on Kikaya Hill. The grounds offer a quieter pause from the city.",
    tip: "Be respectful of worshippers and observe any posted photography guidance."
  },
  {
    id: "uganda-national-mosque",
    name: "Uganda National Mosque",
    category: "Worship",
    description: "A prominent mosque on Old Kampala Hill. Visitors can learn about its architecture and role in the city when tours are available.",
    tip: "Confirm tour availability and dress requirements before arriving."
  },
  {
    id: "lubiri",
    name: "Lubiri (Kabaka’s Palace)",
    category: "History",
    description: "The royal palace grounds in Mengo connect visitors with the history of the Buganda Kingdom and Kampala’s past.",
    tip: "Arrange a visit through current local guidance and follow site rules."
  },
  {
    id: "owino-market",
    name: "Owino Market",
    category: "Markets",
    description: "Also known as St. Balikuddembe Market, this busy trading area offers a glimpse of Kampala’s everyday commerce and energy.",
    tip: "Go with someone familiar with the area, keep belongings secure, and ask before photographing people."
  },
  {
    id: "ndere-centre",
    name: "Ndere Cultural Centre",
    category: "Culture",
    description: "A venue for Ugandan music, dance, and performance. An event can be a lively way to encounter different cultural traditions.",
    tip: "Look up the current performance schedule and book ahead if needed."
  }
];

function readStoredArray(key) {
  try {
    const storedValue = localStorage.getItem(key);
    if (!storedValue) {
      return [];
    }

    const parsedValue = JSON.parse(storedValue);
    return Array.isArray(parsedValue) ? parsedValue : [];
  } catch (error) {
    console.error(`Unable to read saved information for ${key}.`, error);
    return [];
  }
}

function readStoredObject(key) {
  try {
    const storedValue = localStorage.getItem(key);
    if (!storedValue) {
      return null;
    }

    const parsedValue = JSON.parse(storedValue);
    return parsedValue && typeof parsedValue === "object" && !Array.isArray(parsedValue)
      ? parsedValue
      : null;
  } catch (error) {
    console.error(`Unable to read saved information for ${key}.`, error);
    return null;
  }
}

function writeStoredValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Unable to save information for ${key}.`, error);
    return false;
  }
}

function getSavedPlaceIds() {
  const savedIds = readStoredArray(STORAGE_KEYS.savedPlaces);
  return savedIds.filter((id) => places.some((place) => place.id === id));
}

function renderPlaceCards(category = "All", searchTerm = "") {
  const placeList = document.querySelector("#place-list");
  if (!placeList) {
    return;
  }

  const savedIds = getSavedPlaceIds();
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const matchingPlaces = places.filter((place) => {
    const matchesCategory = category === "All" || place.category === category;
    const searchableText = `${place.name} ${place.category} ${place.description}`.toLowerCase();
    return matchesCategory && searchableText.includes(normalizedSearch);
  });

  if (matchingPlaces.length === 0) {
    placeList.innerHTML = `<p class="empty-state">No places match that search. Try another word or choose a different category.</p>`;
  } else {
    placeList.innerHTML = matchingPlaces.map((place) => {
      const isSaved = savedIds.includes(place.id);
      const buttonText = isSaved ? "Remove from my list" : "Add to my list";
      return `
        <article class="place-card">
          <p class="place-category">${place.category}</p>
          <h3>${place.name}</h3>
          <p>${place.description}</p>
          <p class="place-tip"><strong>Before you go:</strong> ${place.tip}</p>
          <button class="save-button" type="button" data-place-id="${place.id}" aria-pressed="${isSaved}">${buttonText}</button>
        </article>
      `;
    }).join("");
  }

  const resultsSummary = document.querySelector("#results-summary");
  resultsSummary.textContent = `Showing ${matchingPlaces.length} ${matchingPlaces.length === 1 ? "place" : "places"}.`;
  renderSavedPlaces();
}

function renderSavedPlaces() {
  const savedList = document.querySelector("#saved-list");
  if (!savedList) {
    return;
  }

  const savedPlaces = getSavedPlaceIds()
    .map((id) => places.find((place) => place.id === id))
    .filter((place) => Boolean(place));
  const savedSummary = document.querySelector("#saved-summary");

  if (savedPlaces.length === 0) {
    savedSummary.textContent = "Your list is empty. Add places from the guide above to keep them handy.";
    savedList.innerHTML = "";
    return;
  }

  savedSummary.textContent = `You have saved ${savedPlaces.length} ${savedPlaces.length === 1 ? "place" : "places"} on this device.`;
  savedList.innerHTML = savedPlaces.map((place) => `<li>${place.name}</li>`).join("");
}

function toggleSavedPlace(placeId) {
  const savedIds = getSavedPlaceIds();
  const nextSavedIds = savedIds.includes(placeId)
    ? savedIds.filter((id) => id !== placeId)
    : [...savedIds, placeId];

  if (!writeStoredValue(STORAGE_KEYS.savedPlaces, nextSavedIds)) {
    const resultsSummary = document.querySelector("#results-summary");
    resultsSummary.textContent = "Your browser could not save this list. Check your storage settings and try again.";
    return;
  }

  const activeFilter = document.querySelector(".filter-button[aria-pressed='true']");
  const searchTerm = document.querySelector("#place-search").value;
  renderPlaceCards(activeFilter ? activeFilter.dataset.category : "All", searchTerm);
}

function setupExplorePage() {
  const placeList = document.querySelector("#place-list");
  if (!placeList) {
    return;
  }

  const searchInput = document.querySelector("#place-search");
  const filterButtons = document.querySelectorAll(".filter-button");
  const queryCategory = new URLSearchParams(window.location.search).get("category");
  const validCategory = [...filterButtons].some((button) => button.dataset.category === queryCategory);
  let activeCategory = validCategory ? queryCategory : "All";

  filterButtons.forEach((button) => {
    const isActive = button.dataset.category === activeCategory;
    button.setAttribute("aria-pressed", `${isActive}`);
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      filterButtons.forEach((filterButton) => {
        filterButton.setAttribute("aria-pressed", `${filterButton === button}`);
      });
      renderPlaceCards(activeCategory, searchInput.value);
    });
  });

  searchInput.addEventListener("input", () => {
    renderPlaceCards(activeCategory, searchInput.value);
  });

  placeList.addEventListener("click", (event) => {
    const saveButton = event.target.closest("[data-place-id]");
    if (saveButton) {
      toggleSavedPlace(saveButton.dataset.placeId);
    }
  });

  renderPlaceCards(activeCategory, "");
}

function renderVisitPlan() {
  const savedPlan = readStoredObject(STORAGE_KEYS.visitPlan);
  const planOutput = document.querySelector("#saved-plan");
  const clearButton = document.querySelector("#clear-plan");
  if (!planOutput || !clearButton) {
    return;
  }

  if (!savedPlan) {
    planOutput.innerHTML = "";
    clearButton.hidden = true;
    return;
  }

  const interests = Array.isArray(savedPlan.interests) && savedPlan.interests.length > 0
    ? savedPlan.interests
      .map((interest) => escapeHTML(interest))
      .reduce((summary, interest, index) => `${summary}${index ? ", " : ""}${interest}`, "")
    : "No interests selected yet";
  const notes = savedPlan.notes ? `<p><strong>Your note:</strong> ${escapeHTML(savedPlan.notes)}</p>` : "";
  planOutput.innerHTML = `
    <h3>Your saved visit starter</h3>
    <p><strong>Time available:</strong> ${escapeHTML(savedPlan.visitLength)}</p>
    <p><strong>Interests:</strong> ${interests}</p>
    ${notes}
  `;
  clearButton.hidden = false;
}

function escapeHTML(value) {
  const entities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  return `${value}`.replace(/[&<>"']/g, (character) => entities[character]);
}

function setupVisitForm() {
  const form = document.querySelector("#visit-form");
  if (!form) {
    return;
  }

  const formMessage = document.querySelector("#form-message");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formMessage.classList.remove("is-error");

    const formData = new FormData(form);
    const visitLength = formData.get("visitLength");
    if (!visitLength) {
      formMessage.textContent = "Choose how much time you have before saving your visit starter.";
      formMessage.classList.add("is-error");
      return;
    }

    const visitPlan = {
      visitLength,
      interests: formData.getAll("interest"),
      notes: formData.get("notes").trim()
    };

    if (!writeStoredValue(STORAGE_KEYS.visitPlan, visitPlan)) {
      formMessage.textContent = "Your browser could not save these notes. Check your storage settings and try again.";
      formMessage.classList.add("is-error");
      return;
    }

    formMessage.textContent = "Your visit starter is saved in this browser.";
    renderVisitPlan();
  });

  document.querySelector("#clear-plan").addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.visitPlan);
      form.reset();
      formMessage.textContent = "Your saved visit notes have been cleared.";
      formMessage.classList.remove("is-error");
      renderVisitPlan();
    } catch (error) {
      console.error("Unable to clear the saved visit notes.", error);
      formMessage.textContent = "Your browser could not clear these notes. Check your storage settings.";
      formMessage.classList.add("is-error");
    }
  });

  renderVisitPlan();
}

function setCurrentYear() {
  const yearElement = document.querySelector("#current-year");
  if (yearElement) {
    yearElement.textContent = `${new Date().getFullYear()}`;
  }
}

setCurrentYear();
setupExplorePage();
setupVisitForm();
