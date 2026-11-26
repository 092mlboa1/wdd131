const temples = [
  {
    templeName: "Aba Nigeria",
    location: "Aba, Nigeria",
    dedicated: "2005, August, 7",
    area: 11500,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/aba-nigeria/400x250/aba-nigeria-temple-lds-273999-wallpaper.jpg"
  },
  {
    templeName: "Manti Utah",
    location: "Manti, Utah, United States",
    dedicated: "1888, May, 21",
    area: 74792,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/manti-utah/400x250/manti-temple-768192-wallpaper.jpg"
  },
  {
    templeName: "Payson Utah",
    location: "Payson, Utah, United States",
    dedicated: "2015, June, 7",
    area: 96630,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/payson-utah/400x225/payson-utah-temple-exterior-1416671-wallpaper.jpg"
  },
  {
    templeName: "Yigo Guam",
    location: "Yigo, Guam",
    dedicated: "2020, May, 2",
    area: 6861,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/yigo-guam/400x250/yigo_guam_temple_2.jpg"
  },
  {
    templeName: "Washington D.C.",
    location: "Kensington, Maryland, United States",
    dedicated: "1974, November, 19",
    area: 156558,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/washington-dc/400x250/washington_dc_temple-exterior-2.jpeg"
  },
  {
    templeName: "Lima Perú",
    location: "Lima, Perú",
    dedicated: "1986, January, 10",
    area: 9600,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/lima-peru/400x250/lima-peru-temple-evening-1075606-wallpaper.jpg"
  },
  {
    templeName: "Mexico City Mexico",
    location: "Mexico City, Mexico",
    dedicated: "1983, December, 2",
    area: 116642,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/mexico-city-mexico/400x250/mexico-city-temple-exterior-1518361-wallpaper.jpg"
  },
  {
    templeName: "St. George Utah",
    location: "St. George, Utah, United States",
    dedicated: "1877, April, 6",
    area: 143969,
    imageUrl: "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/st-george-utah/400x250/st-george-temple-lds-149536-wallpaper.jpg"
  },
  {
    templeName: "Rome Italy",
    location: "Rome, Italy",
    dedicated: "2019, March, 10",
    area: 41010,
    imageUrl: "images/rome-italy.jpg"
  },
  {
    templeName: "Salt Lake",
    location: "Salt Lake City, Utah, United States",
    dedicated: "1893, April, 6",
    area: 382207,
    imageUrl: "images/salt-lake.jpeg"
  }
];

const currentYear = document.getElementById("currentyear");
const lastModified = document.getElementById("lastModified");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.getElementById("primary-navigation");
const filterLinks = document.querySelectorAll(".primary-nav a[data-filter]");
const templeGrid = document.querySelector(".temple-grid");
const heading = document.querySelector("main h1");

const filterNames = {
  all: "Home",
  old: "Old Temples",
  new: "New Temples",
  large: "Large Temples",
  small: "Small Temples"
};

function updateFooter() {
  const now = new Date();
  currentYear.textContent = now.getFullYear();
  lastModified.textContent = `Last modified: ${document.lastModified}`;
}

function createTempleCard(temple) {
  const card = document.createElement("figure");
  card.className = "temple-card";

  const image = document.createElement("img");
  image.src = temple.imageUrl;
  image.alt = temple.templeName;
  image.loading = "lazy";
  image.width = 400;
  image.height = 250;

  const caption = document.createElement("figcaption");
  const name = document.createElement("h2");
  name.textContent = temple.templeName;

  const location = document.createElement("p");
  location.innerHTML = `<span>Location:</span> ${temple.location}`;

  const dedicated = document.createElement("p");
  dedicated.innerHTML = `<span>Dedicated:</span> ${temple.dedicated}`;

  const area = document.createElement("p");
  area.innerHTML = `<span>Area:</span> ${temple.area.toLocaleString()} sq ft`;

  caption.append(name, location, dedicated, area);
  card.append(image, caption);
  return card;
}

function displayTemples(templesToDisplay) {
  templeGrid.replaceChildren();
  templesToDisplay.forEach((temple) => {
    templeGrid.appendChild(createTempleCard(temple));
  });
}

function getDedicatedYear(dedicated) {
  return Number(dedicated.split(",")[0]);
}

function setFilter(filter) {
  let filteredTemples = temples;

  if (filter === "old") {
    filteredTemples = temples.filter((temple) => getDedicatedYear(temple.dedicated) < 1900);
  } else if (filter === "new") {
    filteredTemples = temples.filter((temple) => getDedicatedYear(temple.dedicated) > 2000);
  } else if (filter === "large") {
    filteredTemples = temples.filter((temple) => temple.area > 90000);
  } else if (filter === "small") {
    filteredTemples = temples.filter((temple) => temple.area < 10000);
  }

  displayTemples(filteredTemples);
  heading.textContent = filterNames[filter] || filterNames.all;
  filterLinks.forEach((link) => {
    if (link.dataset.filter === filter) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  menuToggle.querySelector("span").textContent = isExpanded ? "☰" : "×";
  navigation.hidden = isExpanded;
});

filterLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setFilter(link.dataset.filter);
    navigation.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    menuToggle.querySelector("span").textContent = "☰";
  });
});

updateFooter();
setFilter("all");
