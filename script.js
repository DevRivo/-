"use strict";

/* =========================================
   1. إعدادات الموقع والعناصر الأساسية
========================================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const elements = {
  categoriesGrid: $("#categoriesGrid"),
  diseasesGrid: $("#diseasesGrid"),
  favoritesGrid: $("#favoritesGrid"),

  diseasesSection: $("#diseasesSection"),
  favoritesSection: $("#favoritesSection"),

  searchInput: $("#searchInput"),
  searchResults: $("#searchResults"),
  clearSearch: $("#clearSearch"),

  themeToggle: $("#themeToggle"),
  favoritesToggle: $("#favoritesToggle"),
  favoritesCounter: $("#favoritesCounter"),

  categoryCounter: $("#categoryCounter"),
  backToCategories: $("#backToCategories"),

  modal: $("#diseaseModal"),
  modalBody: $("#modalBody"),
  modalDiseaseName: $("#modalDiseaseName"),
  closeModal: $("#closeModal"),
  modalBackButton: $("#modalBackButton")
};


/* =========================================
   2. أقسام الأمراض
========================================= */

const categories = [
  { id: "hereditary", name: "الأمراض الوراثية", icon: "⌘" },
  { id: "chronic", name: "الأمراض المزمنة", icon: "◷" },
  { id: "infectious", name: "الأمراض المعدية", icon: "✳" },
  { id: "rare", name: "الأمراض النادرة", icon: "✧" },
  { id: "cancer", name: "الأورام والسرطانات", icon: "◉" },
  { id: "heart", name: "أمراض القلب والأوعية", icon: "♡" },
  { id: "blood", name: "أمراض الدم", icon: "◍" },
  { id: "nervous", name: "أمراض الجهاز العصبي", icon: "⌁" },
  { id: "respiratory", name: "أمراض الجهاز التنفسي", icon: "≋" },
  { id: "digestive", name: "أمراض الجهاز الهضمي", icon: "◎" },
  { id: "mental", name: "الصحة النفسية", icon: "◇" },
  { id: "immune", name: "أمراض المناعة", icon: "⬡" },
  { id: "skin", name: "الأمراض الجلدية", icon: "▧" },
  { id: "kidney", name: "أمراض الكلى والمسالك", icon: "◌" },
  { id: "hormonal", name: "أمراض الغدد والهرمونات", icon: "⌬" },
  { id: "bones", name: "أمراض العظام والمفاصل", icon: "╳" },
  { id: "eyes", name: "أمراض العيون", icon: "◉" },
  { id: "children", name: "أمراض الأطفال", icon: "✦" },
  { id: "women", name: "صحة المرأة", icon: "♀" },
  { id: "liver", name: "أمراض الكبد", icon: "◒" }
];


/* =========================================
   3. قراءة قاعدة بيانات الأمراض
========================================= */

// سيتم توفير قاعدة البيانات في الملف الثالث diseases.js.
// يجب تحميل diseases.js قبل script.js داخل index.html.

function getDiseaseDatabase() {
  if (Array.isArray(window.diseases)) {
    return window.diseases;
  }

  if (Array.isArray(window.DISEASES)) {
    return window.DISEASES;
  }

  return [];
}

let diseases = getDiseaseDatabase();

function refreshDiseaseDatabase() {
  diseases = getDiseaseDatabase();
}


/* =========================================
   4. أدوات مساعدة
========================================= */

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}

function getDiseaseCategories(disease) {
  if (Array.isArray(disease.categories)) {
    return disease.categories;
  }

  if (disease.category) {
    return [disease.category];
  }

  return [];
}

function getCategoryName(categoryId) {
  const category = categories.find(item =>
    item.id === categoryId || item.name === categoryId
  );

  return category ? category.name : categoryId;
}

function getDiseaseById(id) {
  return diseases.find(disease =>
    String(disease.id) === String(id)
  );
}

function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[ًٌٍَُِّْـ]/g, "");
}


/* =========================================
   5. المفضلة وحفظها
========================================= */

const FAVORITES_KEY = "daleel_diseases_favorites";

function getFavorites() {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("تعذر قراءة المفضلة:", error);
    return [];
  }
}

let favorites = getFavorites();

function saveFavorites() {
  try {
    localStorage.setItem(
      FAVORITES_KEY,
      JSON.stringify(favorites)
    );
  } catch (error) {
    console.error("تعذر حفظ المفضلة:", error);
  }
}

function isFavorite(id) {
  return favorites.includes(String(id));
}

function updateFavoritesCounter() {
  if (elements.favoritesCounter) {
    elements.favoritesCounter.textContent = favorites.length;
  }
}

function toggleFavorite(id) {
  const diseaseId = String(id);

  if (isFavorite(diseaseId)) {
    favorites = favorites.filter(item => item !== diseaseId);
  } else {
    favorites.push(diseaseId);
  }

  saveFavorites();
  updateFavoritesCounter();

  renderFavorites();
  renderCurrentDiseases();
}


/* =========================================
   6. إنشاء بطاقة المرض
========================================= */

function createDiseaseCard(disease) {
  const card = document.createElement("article");

  card.className = "disease-card";
  card.dataset.id = disease.id;

  const favoriteClass = isFavorite(disease.id) ? "active" : "";
  const favoriteSymbol = isFavorite(disease.id) ? "♥" : "♡";

  card.innerHTML = `
    <div class="disease-card-top">
      <span class="disease-icon">
        ${escapeHTML(disease.icon || "✧")}
      </span>

      <button
        class="favorite-button ${favoriteClass}"
        type="button"
        data-favorite="${escapeHTML(disease.id)}"
        aria-label="إضافة إلى المفضلة"
        aria-pressed="${isFavorite(disease.id)}"
      >
        ${favoriteSymbol}
      </button>
    </div>

    <h3>${escapeHTML(disease.name || "مرض غير معروف")}</h3>

    <p>
      ${escapeHTML(disease.description || "لا يتوفر وصف مختصر لهذا المرض حاليًا.")}
    </p>

    <button
      class="read-more"
      type="button"
      data-open-disease="${escapeHTML(disease.id)}"
    >
      اقرأ التفاصيل ←
    </button>
  `;

  return card;
}


/* =========================================
   7. عرض أقسام الأمراض
========================================= */

function renderCategories() {
  if (!elements.categoriesGrid) return;

  elements.categoriesGrid.innerHTML = "";

  categories.forEach(category => {
    const count = diseases.filter(disease =>
      getDiseaseCategories(disease).includes(category.id) ||
      getDiseaseCategories(disease).includes(category.name)
    ).length;

    const card = document.createElement("article");

    card.className = "category-card";
    card.dataset.category = category.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");

    card.innerHTML = `
      <div class="category-icon">
        ${escapeHTML(category.icon)}
      </div>

      <h3>${escapeHTML(category.name)}</h3>

      <p>${count} أمراض</p>
    `;

    elements.categoriesGrid.appendChild(card);
  });
}


/* =========================================
   8. عرض أمراض قسم محدد
========================================= */

let currentCategory = null;

function showCategory(categoryId) {
  const category = categories.find(item =>
    item.id === categoryId || item.name === categoryId
  );

  if (!category) return;

  currentCategory = category.id;

  const categoryDiseases = diseases.filter(disease => {
    const diseaseCategories = getDiseaseCategories(disease);

    return (
      diseaseCategories.includes(category.id) ||
      diseaseCategories.includes(category.name)
    );
  });

  if (elements.categoriesGrid) {
    elements.categoriesGrid.style.display = "none";
  }

  if (elements.favoritesSection) {
    elements.favoritesSection.classList.remove("active");
  }

  if (elements.diseasesSection) {
    elements.diseasesSection.classList.add("active");
  }

  const heading = $("#diseasesTitle");

  if (heading) {
    heading.textContent = category.name;
  }

  if (elements.categoryCounter) {
    elements.categoryCounter.textContent =
      `${categoryDiseases.length} أمراض`;
  }

  renderDiseaseList(categoryDiseases);

  if (elements.diseasesSection) {
    elements.diseasesSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}


/* =========================================
   9. عرض قائمة الأمراض
========================================= */

function renderDiseaseList(list) {
  if (!elements.diseasesGrid) return;

  elements.diseasesGrid.innerHTML = "";

  if (!list.length) {
    elements.diseasesGrid.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">◇</span>
        <h3>لا توجد أمراض في هذا القسم حاليًا</h3>
        <p>سيتم عرض الأمراض هنا عند إضافتها إلى قاعدة البيانات.</p>
      </div>
    `;

    return;
  }

  list.forEach(disease => {
    elements.diseasesGrid.appendChild(
      createDiseaseCard(disease)
    );
  });
}

function renderCurrentDiseases() {
  if (!currentCategory) return;

  const list = diseases.filter(disease => {
    const diseaseCategories = getDiseaseCategories(disease);

    return (
      diseaseCategories.includes(currentCategory) ||
      diseaseCategories.includes(getCategoryName(currentCategory))
    );
  });

  renderDiseaseList(list);
}


/* =========================================
   10. عرض المفضلة
========================================= */

function renderFavorites() {
  if (!elements.favoritesGrid) return;

  elements.favoritesGrid.innerHTML = "";

  const favoriteDiseases = favorites
    .map(id => getDiseaseById(id))
    .filter(Boolean);

  if (!favoriteDiseases.length) {
    elements.favoritesGrid.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">♡</span>
        <h3>قائمة المفضلة فارغة</h3>
        <p>اضغط على علامة القلب بجانب أي مرض لحفظه هنا.</p>
      </div>
    `;

    return;
  }

  favoriteDiseases.forEach(disease => {
    elements.favoritesGrid.appendChild(
      createDiseaseCard(disease)
    );
  });
}

function showFavorites() {
  if (elements.categoriesGrid) {
    elements.categoriesGrid.style.display = "none";
  }

  if (elements.diseasesSection) {
    elements.diseasesSection.classList.remove("active");
  }

  if (elements.favoritesSection) {
    elements.favoritesSection.classList.add("active");
  }

  currentCategory = null;

  renderFavorites();

  elements.favoritesSection?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


/* =========================================
   11. الرجوع إلى الأقسام
========================================= */

function showCategories() {
  currentCategory = null;

  if (elements.categoriesGrid) {
    elements.categoriesGrid.style.display = "grid";
  }

  if (elements.diseasesSection) {
    elements.diseasesSection.classList.remove("active");
  }

  if (elements.favoritesSection) {
    elements.favoritesSection.classList.remove("active");
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* =========================================
   12. تفاصيل المرض
========================================= */

const detailSections = [
  { key: "causes", title: "الأسباب", icon: "⌁" },
  { key: "symptoms", title: "الأعراض", icon: "◉" },
  { key: "complications", title: "المضاعفات والمخاطر", icon: "⚠" },
  { key: "diagnosis", title: "التشخيص", icon: "⌕" },
  { key: "treatment", title: "العلاج", icon: "✚" },
  { key: "prevention", title: "الوقاية", icon: "◇" },
  { key: "inheritance", title: "الوراثة", icon: "⌘" },
  { key: "contagion", title: "العدوى", icon: "✳" },
  { key: "when", title: "متى تزور الطبيب؟", icon: "◷" }
];

function formatDetailValue(value) {
  if (Array.isArray(value)) {
    return value.map(item =>
      `<li>${escapeHTML(item)}</li>`
    ).join("");
  }

  return escapeHTML(value || "لا تتوفر معلومات تفصيلية حاليًا.");
}

function openDiseaseDetails(id) {
  const disease = getDiseaseById(id);

  if (!disease || !elements.modal) return;

  if (elements.modalDiseaseName) {
    elements.modalDiseaseName.textContent = disease.name;
  }

  const sectionsHTML = detailSections.map(section => {
    const value = disease[section.key];

    return `
      <section class="detail-section">
        <h3>
          <span>${section.icon}</span>
          ${section.title}
        </h3>

        ${
          Array.isArray(value)
            ? `<ul>${formatDetailValue(value)}</ul>`
            : `<p>${formatDetailValue(value)}</p>`
        }
      </section>
    `;
  }).join("");

  const categoriesHTML = getDiseaseCategories(disease)
    .map(category => `
      <span class="detail-tag">
        ${escapeHTML(getCategoryName(category))}
      </span>
    `)
    .join("");

  const sourcesHTML = Array.isArray(disease.sources)
    ? disease.sources.map(source => {
        const name = typeof source === "string"
          ? source
          : source.name;

        const url = typeof source === "object"
          ? source.url
          : "";

        if (url) {
          return `
            <a
              class="source-link"
              href="${escapeHTML(url)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              ${escapeHTML(name)}
            </a>
          `;
        }

        return `
          <span class="source-link">
            ${escapeHTML(name)}
          </span>
        `;
      }).join("")
    : `<span class="source-link">يرجى مراجعة المصادر الطبية الموثوقة.</span>`;

  elements.modalBody.innerHTML = `
    <div class="detail-tags">
      ${categoriesHTML}
    </div>

    <div class="modal-description">
      ${escapeHTML(disease.description || "لا يتوفر وصف لهذا المرض حاليًا.")}
    </div>

    ${sectionsHTML}

    <section class="detail-section">
      <h3>المصادر الطبية</h3>

      <div class="sources-list">
        ${sourcesHTML}
      </div>
    </section>

    ${
      disease.reviewed
        ? `<small>آخر مراجعة: ${escapeHTML(disease.reviewed)}</small>`
        : ""
    }
  `;

  elements.modal.classList.add("show");
  elements.modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeDiseaseDetails() {
  if (!elements.modal) return;

  elements.modal.classList.remove("show");
  elements.modal.setAttribute("aria-hidden", "true");

  document.body.style.overflow = "";
}


/* =========================================
   13. البحث عن الأمراض
========================================= */

function searchDiseases(query) {
  const searchTerm = normalizeText(query);

  if (!searchTerm) return [];

  return diseases.filter(disease => {
    const searchableContent = [
      disease.name,
      disease.description,
      ...(Array.isArray(disease.synonyms) ? disease.synonyms : []),
      ...getDiseaseCategories(disease).map(getCategoryName)
    ].join(" ");

    return normalizeText(searchableContent).includes(searchTerm);
  });
}

function renderSearchResults(results, query) {
  if (!elements.searchResults) return;

  elements.searchResults.innerHTML = "";

  if (!query.trim()) {
    elements.searchResults.classList.remove("show");
    return;
  }

  elements.searchResults.classList.add("show");

  if (!results.length) {
    elements.searchResults.innerHTML = `
      <div class="search-empty">
        <strong>لا توجد نتائج مطابقة</strong>
        <span>جرّب اسماً آخر</span>
      </div>
    `;

    return;
  }

  results.slice(0, 10).forEach(disease => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "search-result-item";
    button.dataset.searchDisease = disease.id;

    button.innerHTML = `
      <span>${escapeHTML(disease.name)}</span>
      <small>عرض التفاصيل ←</small>
    `;

    elements.searchResults.appendChild(button);
  });
}

function handleSearch() {
  if (!elements.searchInput) return;

  const query = elements.searchInput.value;

  if (elements.clearSearch) {
    elements.clearSearch.style.display =
      query.length ? "block" : "none";
  }

  const results = searchDiseases(query);

  renderSearchResults(results, query);
}

function clearSearchInput() {
  if (!elements.searchInput) return;

  elements.searchInput.value = "";

  if (elements.searchResults) {
    elements.searchResults.classList.remove("show");
    elements.searchResults.innerHTML = "";
  }

  if (elements.clearSearch) {
    elements.clearSearch.style.display = "none";
  }

  elements.searchInput.focus();
}


/* =========================================
   14. الوضع الليلي
========================================= */

const THEME_KEY = "daleel_diseases_theme";

function applyTheme(theme) {
  const isDark = theme === "dark";

  document.body.classList.toggle("dark-mode", isDark);

  if (elements.themeToggle) {
    elements.themeToggle.textContent = isDark ? "☼" : "☾";

    elements.themeToggle.setAttribute(
      "aria-label",
      isDark ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"
    );
  }
}

function toggleTheme() {
  const isDark = document.body.classList.contains("dark-mode");
  const newTheme = isDark ? "light" : "dark";

  localStorage.setItem(THEME_KEY, newTheme);
  applyTheme(newTheme);
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);

  applyTheme(savedTheme === "dark" ? "dark" : "light");
}


/* =========================================
   15. التعامل مع النقرات
========================================= */

document.addEventListener("click", event => {
  const categoryCard = event.target.closest("[data-category]");

  if (categoryCard) {
    showCategory(categoryCard.dataset.category);
    return;
  }

  const favoriteButton = event.target.closest("[data-favorite]");

  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.favorite);
    return;
  }

  const openButton = event.target.closest("[data-open-disease]");

  if (openButton) {
    openDiseaseDetails(openButton.dataset.openDisease);
    return;
  }

  const searchResult = event.target.closest("[data-search-disease]");

  if (searchResult) {
    openDiseaseDetails(searchResult.dataset.searchDisease);

    if (elements.searchResults) {
      elements.searchResults.classList.remove("show");
    }

    return;
  }

  if (
    elements.modal &&
    event.target === elements.modal
  ) {
    closeDiseaseDetails();
  }
});


/* =========================================
   16. أحداث لوحة المفاتيح
========================================= */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeDiseaseDetails();

    if (elements.searchResults) {
      elements.searchResults.classList.remove("show");
    }
  }

  if (
    event.key === "Enter" &&
    document.activeElement?.matches("[data-category]")
  ) {
    document.activeElement.click();
  }
});


/* =========================================
   17. ربط أزرار الموقع
========================================= */

function bindEvents() {
  elements.searchInput?.addEventListener("input", handleSearch);

  elements.clearSearch?.addEventListener(
    "click",
    clearSearchInput
  );

  elements.themeToggle?.addEventListener(
    "click",
    toggleTheme
  );

  elements.favoritesToggle?.addEventListener(
    "click",
    showFavorites
  );

  elements.backToCategories?.addEventListener(
    "click",
    showCategories
  );

  elements.closeModal?.addEventListener(
    "click",
    closeDiseaseDetails
  );

  elements.modalBackButton?.addEventListener(
    "click",
    closeDiseaseDetails
  );

  document.addEventListener("click", event => {
    const clickedInsideSearch =
      event.target.closest(".search-container");

    if (!clickedInsideSearch) {
      elements.searchResults?.classList.remove("show");
    }
  });
}


/* =========================================
   18. تشغيل الموقع
========================================= */

function initializeWebsite() {
  refreshDiseaseDatabase();

  loadTheme();

  bindEvents();

  renderCategories();

  renderFavorites();

  updateFavoritesCounter();

  if (elements.searchResults) {
    elements.searchResults.classList.remove("show");
  }

  console.log("دليل الأمراض: تم تشغيل الموقع بنجاح.");

  if (!diseases.length) {
    console.warn(
      "قاعدة بيانات الأمراض غير موجودة. أضف diseases.js قبل script.js."
    );
  }
}

document.addEventListener(
  "DOMContentLoaded",
  initializeWebsite
);
