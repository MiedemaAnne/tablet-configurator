const brandButtonsContainer = document.getElementById("brand-buttons");
const seriesSection = document.getElementById("series-section");
const seriesButtonsContainer = document.getElementById("series-buttons");
const sizeSection = document.getElementById("size-section");
const sizeButtonsContainer = document.getElementById("size-buttons");
const mountCategoryButtonsContainer = document.getElementById("mount-category-buttons");
const mountOptionSection = document.getElementById("mount-option-section");
const mountOptionTitleElement = document.getElementById("mount-option-title");
const mountOptionButtonsContainer = document.getElementById("mount-option-buttons");
const mountExtraSection = document.getElementById("mount-extra-section");
const mountExtraTitleElement = document.getElementById("mount-extra-title");
const mountExtraButtonsContainer = document.getElementById("mount-extra-buttons");
const modelsListElement = document.getElementById("models-list");
const casingResultsElement = document.getElementById("casing-results");
const resultTitleElement = document.getElementById("result-title");
const breadcrumbElement = document.getElementById("breadcrumb");

let tablets = [];
let mounts = [];
let selectedBrand = null;
let selectedSeries = null;
let selectedSize = null;
let selectedMountCategory = null;
let selectedMountOption = null;
let selectedMountExtra = null;

function extractTablets(data) {
  if (Array.isArray(data?.tablets)) return data.tablets;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function extractMounts(data) {
  if (Array.isArray(data?.mounts)) return data.mounts;
  return [];
}

function getUniqueValues(items, key) {
  return [...new Set(items.map((item) => item[key]).filter(Boolean))];
}

function normalizeValue(value) {
  return String(value ?? "").trim();
}

function matchesSelectedTablet(tablet) {
  return (
    normalizeValue(tablet.brand) === normalizeValue(selectedBrand) &&
    normalizeValue(tablet.series) === normalizeValue(selectedSeries) &&
    normalizeValue(tablet.size) === normalizeValue(selectedSize)
  );
}

function renderButtons(container, values, key, onSelect) {
  container.innerHTML = "";

  values.forEach((value) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.dataset[key] = value;
    button.textContent = value;
    button.addEventListener("click", () => onSelect(value));
    container.appendChild(button);
  });
}

function setActiveButton(container, key, value) {
  const buttons = container.querySelectorAll(".filter-button");
  buttons.forEach((button) => {
    const isActive = button.dataset[key] === value;
    button.classList.toggle("is-selected", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function getTabletsForBrand(brand) {
  return tablets.filter((tablet) => normalizeValue(tablet.brand) === normalizeValue(brand));
}

function getTabletsForBrandAndSeries() {
  return tablets.filter(
    (tablet) =>
      normalizeValue(tablet.brand) === normalizeValue(selectedBrand) &&
      normalizeValue(tablet.series) === normalizeValue(selectedSeries)
  );
}

function getMountsForCategory() {
  return mounts.filter((mount) => mount.mountCategory === selectedMountCategory);
}

function getMountsForCategoryAndOption() {
  return mounts.filter(
    (mount) =>
      mount.mountCategory === selectedMountCategory &&
      mount.mountOption === selectedMountOption
  );
}

function getMountsForFullMountSelection() {
  return mounts.filter(
    (mount) =>
      mount.mountCategory === selectedMountCategory &&
      mount.mountOption === selectedMountOption &&
      (selectedMountExtra ? mount.mountExtra === selectedMountExtra : !mount.mountExtra)
  );
}

function resetSeries() {
  selectedSeries = null;
  seriesSection.hidden = true;
  seriesButtonsContainer.innerHTML = "";
}

function resetSize() {
  selectedSize = null;
  sizeSection.hidden = true;
  sizeButtonsContainer.innerHTML = "";
}

function resetMountOption() {
  selectedMountOption = null;
  mountOptionSection.hidden = true;
  mountOptionButtonsContainer.innerHTML = "";
}

function resetMountExtra() {
  selectedMountExtra = null;
  mountExtraSection.hidden = true;
  mountExtraButtonsContainer.innerHTML = "";
}

function renderBreadcrumb() {
  breadcrumbElement.innerHTML = [
    selectedBrand && `<span class="crumb" onclick="resetTo('brand')">${selectedBrand}</span>`,
    selectedSeries && `<span class="crumb" onclick="resetTo('series')">${selectedSeries}</span>`,
    selectedSize && `<span class="crumb" onclick="resetTo('size')">${selectedSize}</span>`,
    selectedMountCategory &&
      `<span class="crumb" onclick="resetTo('mountCategory')">${selectedMountCategory}</span>`,
    selectedMountOption &&
      `<span class="crumb" onclick="resetTo('mountOption')">${selectedMountOption}</span>`,
    selectedMountExtra && `<span>${selectedMountExtra}</span>`,
  ]
    .filter(Boolean)
    .join(" > ");
}

function renderSeries() {
  if (!selectedBrand) {
    resetSeries();
    return;
  }

  const uniqueSeries = getUniqueValues(getTabletsForBrand(selectedBrand), "series");
  seriesSection.hidden = false;

  if (uniqueSeries.length === 0) {
    seriesButtonsContainer.innerHTML = "<p class=\"empty-state\">No series found.</p>";
    return;
  }

  renderButtons(seriesButtonsContainer, uniqueSeries, "series", (series) => {
    selectedSeries = series;
    resetSize();
    selectedMountCategory = null;
    resetMountOption();
    resetMountExtra();
    renderUI();
  });

  if (selectedSeries) {
    setActiveButton(seriesButtonsContainer, "series", selectedSeries);
  }
}

function renderSize() {
  if (!selectedBrand || !selectedSeries) {
    resetSize();
    return;
  }

  const uniqueSizes = getUniqueValues(getTabletsForBrandAndSeries(), "size");
  sizeSection.hidden = false;

  if (uniqueSizes.length === 0) {
    sizeButtonsContainer.innerHTML = "<p class=\"empty-state\">No sizes found.</p>";
    return;
  }

  renderButtons(sizeButtonsContainer, uniqueSizes, "size", (size) => {
    selectedSize = size;
    selectedMountCategory = null;
    resetMountOption();
    resetMountExtra();
    renderUI();
  });

  if (selectedSize) {
    setActiveButton(sizeButtonsContainer, "size", selectedSize);
  }
}

function determineMountCode() {
  const matches = getMountsForFullMountSelection();
  const mountCodes = getUniqueValues(matches, "mountCode");
  return mountCodes.length > 0 ? mountCodes[0] : null;
}

function getSelectedMount() {
  const matches = getMountsForFullMountSelection();
  return matches.length > 0 ? matches[0] : null;
}

function getFilteredTablets() {
  return tablets.filter((t) => matchesSelectedTablet(t));
}

function createResultCard(title, details, imageSrc) {
  const card = document.createElement("div");
  card.className = "result-card";

  if (imageSrc && imageSrc.trim()) {
    const image = document.createElement("img");
    image.src = imageSrc;
    image.alt = title;
    card.appendChild(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "result-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.textContent = title.charAt(0).toUpperCase();
    card.appendChild(placeholder);
  }

  const info = document.createElement("div");
  info.className = "result-info";

  const heading = document.createElement("h4");
  heading.textContent = title;
  info.appendChild(heading);

  details.forEach((detail) => {
    const detailRow = document.createElement("p");
    detailRow.textContent = detail;
    info.appendChild(detailRow);
  });

  card.appendChild(info);
  return card;
}

function renderMountExtras() {
  if (!selectedMountCategory || !selectedMountOption) {
    resetMountExtra();
    return;
  }

  const filteredMounts = getMountsForCategoryAndOption();
  const extras = getUniqueValues(
    filteredMounts.filter((mount) => mount.mountExtra),
    "mountExtra"
  );

  if (extras.length === 0) {
    resetMountExtra();
    return;
  }

  mountExtraTitleElement.textContent =
    normalizeValue(selectedMountCategory).toLowerCase() === "desk" &&
    normalizeValue(selectedMountOption).toLowerCase() === "freestanding"
      ? "Function"
      : "Mount extra";

  mountExtraSection.hidden = false;
  renderButtons(mountExtraButtonsContainer, extras, "mountExtra", (mountExtra) => {
    selectedMountExtra = mountExtra;
    renderUI();
  });

  if (selectedMountExtra && !extras.includes(selectedMountExtra)) {
    selectedMountExtra = null;
  }

  if (selectedMountExtra) {
    setActiveButton(mountExtraButtonsContainer, "mountExtra", selectedMountExtra);
  }
}

function renderMountOptions() {
  if (!selectedMountCategory) {
    resetMountOption();
    resetMountExtra();
    return;
  }

  mountOptionTitleElement.textContent =
    normalizeValue(selectedMountCategory).toLowerCase() === "desk" ? "Type" : "Function";

  const options = getUniqueValues(getMountsForCategory(), "mountOption");
  mountOptionSection.hidden = false;

  if (options.length === 0) {
    mountOptionButtonsContainer.innerHTML = "<p class=\"empty-state\">No mount options found.</p>";
    return;
  }

  renderButtons(mountOptionButtonsContainer, options, "mountOption", (mountOption) => {
    selectedMountOption = mountOption;
    resetMountExtra();
    renderUI();
  });

  if (selectedMountOption && !options.includes(selectedMountOption)) {
    selectedMountOption = null;
    resetMountExtra();
  }

  if (selectedMountOption) {
    setActiveButton(mountOptionButtonsContainer, "mountOption", selectedMountOption);
  }
}

function renderMountCategories() {
  const categories = ["Wall", "Floor", "Desk"].filter((category) =>
    mounts.some((mount) => mount.mountCategory === category)
  );

  renderButtons(mountCategoryButtonsContainer, categories, "mountCategory", (mountCategory) => {
    selectedMountCategory = mountCategory;
    resetMountOption();
    resetMountExtra();
    renderUI();
  });

  if (selectedMountCategory) {
    setActiveButton(mountCategoryButtonsContainer, "mountCategory", selectedMountCategory);
  }
}

function renderCompatibleModels() {
  modelsListElement.innerHTML = "";

  if (!selectedBrand || !selectedSeries || !selectedSize) {
    modelsListElement.innerHTML =
      "<li class=\"empty-state\">Select a size to see compatible models</li>";
    return;
  }

  const filteredTablets = tablets.filter((t) => matchesSelectedTablet(t));
  console.log("Filtered tablets:", filteredTablets);

  if (filteredTablets.length === 0) {
    modelsListElement.innerHTML = "<li class=\"empty-state\">No compatible models found</li>";
    return;
  }

  const uniqueModels = [...new Set(filteredTablets.map((t) => normalizeValue(t.model)).filter(Boolean))];
  modelsListElement.innerHTML = uniqueModels
    .map((model) => `<li>${model}</li>`)
    .join("");
}

function renderProductsToOrder() {
  casingResultsElement.innerHTML = "";

  const selectedMountCode = determineMountCode();
  const selectedMount = getSelectedMount();
  const hasTabletSelection = selectedBrand && selectedSeries && selectedSize;
  const hasMountCode = Boolean(selectedMountCode);
  const hasCompleteSelection = hasTabletSelection && hasMountCode;

  if (!hasCompleteSelection) {
    resultTitleElement.hidden = true;
    casingResultsElement.innerHTML =
      "<p class=\"empty-state\">Complete your selection to see the configuration</p>";
    return;
  }

  resultTitleElement.hidden = false;
  const filteredTablets = getFilteredTablets();
  const casingCodes = getUniqueValues(filteredTablets, "casingCode");

  casingCodes.forEach((casingCode) => {
    const relatedTablets = filteredTablets.filter((tablet) => tablet.casingCode === casingCode);
    const relatedInlayNos = getUniqueValues(relatedTablets, "inlayNo");
    const casingImage = relatedTablets[0]?.casingImage || "";

    casingResultsElement.appendChild(
      createResultCard(
        "Casing",
        [`Code: ${casingCode}`, `Inlay: ${relatedInlayNos.join(", ") || "None"}`],
        casingImage
      )
    );
  });

  casingResultsElement.appendChild(
    createResultCard(
      "Mount",
      [`Code: ${selectedMountCode}`],
      selectedMount?.mountImage || ""
    )
  );
}

function setSelectedBrand(brand) {
  selectedBrand = brand;
  resetSeries();
  resetSize();
  selectedMountCategory = null;
  resetMountOption();
  resetMountExtra();
  renderUI();
}

function renderBrands() {
  const uniqueBrands = getUniqueValues(tablets, "brand");

  if (uniqueBrands.length === 0) {
    brandButtonsContainer.innerHTML = "<p class=\"empty-state\">No brands found in data.json.</p>";
    return;
  }

  renderButtons(brandButtonsContainer, uniqueBrands, "brand", setSelectedBrand);

  if (selectedBrand) {
    setActiveButton(brandButtonsContainer, "brand", selectedBrand);
  }
}

function resetTo(level) {
  if (level === "brand") {
    selectedSeries = null;
    selectedSize = null;
    selectedMountCategory = null;
    selectedMountOption = null;
    selectedMountExtra = null;
  }

  if (level === "series") {
    selectedSize = null;
    selectedMountCategory = null;
    selectedMountOption = null;
    selectedMountExtra = null;
  }

  if (level === "size") {
    selectedMountCategory = null;
    selectedMountOption = null;
    selectedMountExtra = null;
  }

  if (level === "mountCategory") {
    selectedMountOption = null;
    selectedMountExtra = null;
  }

  if (level === "mountOption") {
    selectedMountExtra = null;
  }

  renderUI();
}

function renderUI() {
  if (!selectedBrand) {
    resetSeries();
    resetSize();
  }

  if (!selectedSeries) {
    resetSize();
  }

  if (!selectedMountCategory) {
    resetMountOption();
    resetMountExtra();
  }

  if (!selectedMountOption) {
    resetMountExtra();
  }

  renderBreadcrumb();
  renderBrands();
  renderSeries();
  renderSize();
  renderMountCategories();
  renderMountOptions();
  renderMountExtras();
  renderCompatibleModels();
  renderProductsToOrder();
}

async function loadTablets() {
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error(`Failed to load data.json (${response.status})`);

    const data = await response.json();
    tablets = extractTablets(data);
    mounts = extractMounts(data);

    renderUI();
  } catch (error) {
    console.error("Unable to load data:", error);
    brandButtonsContainer.innerHTML = "<p class=\"empty-state\">Unable to load data.</p>";
    modelsListElement.innerHTML = "<li class=\"empty-state\">Unable to load models</li>";
    casingResultsElement.innerHTML = "<p class=\"empty-state\">Unable to load results</p>";
  }
}

window.resetTo = resetTo;
loadTablets();
