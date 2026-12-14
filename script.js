// 1. DATA: North Star Bakery Menu (Array of Objects)
const bakeryCatalog = [
  { id: "sourdough", name: "North Star Country Sourdough", category: "Breads", price: "$8.00 – $9.50", description: "Classic hearth-baked sourdough made with stone-ground regional wheat." },
  { id: "multigrain", name: "Seeded Multigrain Loaf", category: "Breads", price: "$8.50 – $10.00", description: "Hearty sandwich loaf packed with flax, sunflower, sesame, and pumpkin seeds." },
  { id: "baguette", name: "Traditional French Baguette", category: "Breads", price: "$4.50 – $5.50", description: "Crisp golden crust with a light, chewy interior, baked twice daily." },
  { id: "focaccia", name: "Rosemary Olive Oil Focaccia", category: "Breads", price: "$7.00 – $14.00", description: "Soft, airy flatbread topped with fresh rosemary, flaky sea salt, and extra-virgin olive oil." },
  { id: "croissant", name: "Classic Butter Croissant", category: "Pastries", price: "$4.25 – $4.75", description: "Flaky, honeycombed layers made with cultured European-style butter." },
  { id: "danish", name: "Seasonal Fruit Danish", category: "Pastries", price: "$4.75 – $5.50", description: "Crisp puff pastry filled with vanilla bean pastry cream and local orchard fruit." },
  { id: "cardamom-bun", name: "Cardamom Morning Bun", category: "Pastries", price: "$4.50 – $5.25", description: "Spiced brioche pastry rolled in aromatic freshly ground cardamom and raw cane sugar." },
  { id: "scone", name: "Savory Cheddar & Chive Scone", category: "Pastries", price: "$4.00 – $4.75", description: "Tender buttermilk scone loaded with sharp aged cheddar and fresh garden chives." },
  { id: "berry-cake", name: "Vanilla Bean Berry Layer Cake", category: "Cakes", price: "$42.00 – $75.00", description: "Three layers of moist vanilla sponge with mascarpone cream and fresh berries." },
  { id: "chocolate-cake", name: "Dark Chocolate Espresso Cake", category: "Cakes", price: "$45.00 – $80.00", description: "Rich cocoa cake layered with silky dark chocolate ganache." },
  { id: "lemon-cake", name: "Lemon Elderflower Pound Cake", category: "Cakes", price: "$28.00 – $48.00", description: "Bright citrus loaf cake finished with a fragrant elderflower glaze." }
];

const STORAGE_KEY = "northStarSavedItems";

// 2. BROWSER STORAGE HELPERS (localStorage)
function loadSavedItems() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveItemsToStorage(itemsArray) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(itemsArray));
}

// 3. INTERACTIVE FEATURE: Menu Filter & Pre-Order Wishlist
function renderMenuCards(itemsToDisplay) {
  const container = document.getElementById("interactive-menu-list");
  if (!container) return;

  const savedItems = loadSavedItems();

  container.innerHTML = itemsToDisplay.map(item => {
    const isAlreadySaved = savedItems.some(saved => saved.id === item.id);
    return `
      <article class="menu-card">
        <h3>${item.name} (${item.price})</h3>
        <p><strong>Category:</strong> ${item.category}</p>
        <p>${item.description}</p>
        <button type="button" class="${isAlreadySaved ? 'saved-btn' : ''}" onclick="togglePreOrderItem('${item.id}')">
          ${isAlreadySaved ? "✓ Saved to Pre-Order List (Remove)" : "+ Add to Pre-Order List"}
        </button>
      </article>
    `;
  }).join("");
}

function filterMenuByCategory(category) {
  const filtered = category === "All"
    ? bakeryCatalog
    : bakeryCatalog.filter(item => item.category === category);

  renderMenuCards(filtered);
}

function togglePreOrderItem(itemId) {
  let savedItems = loadSavedItems();
  const exists = savedItems.some(item => item.id === itemId);

  if (exists) {
    savedItems = savedItems.filter(item => item.id !== itemId);
  } else {
    const itemObj = bakeryCatalog.find(item => item.id === itemId);
    if (itemObj) savedItems.push(itemObj);
  }

  saveItemsToStorage(savedItems);
  renderSavedSummary();

  const activeFilter = document.getElementById("category-select")?.value || "All";
  filterMenuByCategory(activeFilter);
}

function clearPreOrderList() {
  localStorage.removeItem(STORAGE_KEY);
  renderSavedSummary();
  const activeFilter = document.getElementById("category-select")?.value || "All";
  filterMenuByCategory(activeFilter);
}

function renderSavedSummary() {
  const listEl = document.getElementById("saved-preorder-items");
  const countEl = document.getElementById("saved-preorder-count");
  if (!listEl || !countEl) return;

  const savedItems = loadSavedItems();
  countEl.textContent = savedItems.length;

  if (savedItems.length === 0) {
    listEl.innerHTML = "<li>No items added yet. Select baked goods above to build your pickup list.</li>";
    return;
  }

  listEl.innerHTML = savedItems.map(item => `
    <li><strong>${item.name}</strong> (${item.price})</li>
  `).join("");
}

// 4. FORM VALIDATION & CROSS-PAGE PRE-FILL
function prefillOrderFromStorage() {
  const detailsTextarea = document.getElementById("item-details");
  const requestTypeSelect = document.getElementById("request-type");
  if (!detailsTextarea) return;

  const savedItems = loadSavedItems();
  if (savedItems.length > 0 && detailsTextarea.value.trim() === "") {
    const formattedList = savedItems.map(item => `- ${item.name} (Qty: 1)`).join("\n");
    detailsTextarea.value = `I would like to pre-order the following items:\n${formattedList}`;
    if (requestTypeSelect) {
      requestTypeSelect.value = "pre-order";
    }
  }
}

function clearFormErrors() {
  const errorIds = ["name-error", "email-error", "date-error", "type-error", "details-error"];
  errorIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
}

function validateContactForm(event) {
  event.preventDefault();
  clearFormErrors();

  const feedbackBanner = document.getElementById("form-feedback");
  if (feedbackBanner) feedbackBanner.textContent = "";

  let isValid = true;

  // Name Check (Required + Min Length)
  const nameVal = document.getElementById("customer-name").value.trim();
  if (nameVal.length < 2) {
    document.getElementById("name-error").textContent = "Please enter your full name (at least 2 characters).";
    isValid = false;
  }

  // Email Format Check
  const emailVal = document.getElementById("customer-email").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(emailVal)) {
    document.getElementById("email-error").textContent = "Please enter a valid email address (e.g., jane@example.com).";
    isValid = false;
  }

  // Pickup Date Check (Required + Closed Mondays Check)
  const dateVal = document.getElementById("pickup-date").value;
  if (!dateVal) {
    document.getElementById("date-error").textContent = "Please select a preferred pickup date.";
    isValid = false;
  } else {
    const selectedDate = new Date(dateVal + "T00:00:00");
    if (selectedDate.getDay() === 1) {
      document.getElementById("date-error").textContent = "North Star Bakery is closed on Mondays. Please choose Tuesday–Sunday.";
      isValid = false;
    }
  }

  // Request Type Check (Required)
  const typeVal = document.getElementById("request-type").value;
  if (!typeVal) {
    document.getElementById("type-error").textContent = "Please select a request type.";
    isValid = false;
  }

  // Item Details Check (Required + Min Length)
  const detailsVal = document.getElementById("item-details").value.trim();
  if (detailsVal.length < 10) {
    document.getElementById("details-error").textContent = "Please provide at least 10 characters describing your order or inquiry.";
    isValid = false;
  }

  if (isValid && feedbackBanner) {
    feedbackBanner.textContent = `Thank you, ${nameVal}! Your request has been submitted. We will confirm by email shortly.`;
  }
}

// 5. INITIALIZE ON PAGE LOAD
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("interactive-menu-list")) {
    renderMenuCards(bakeryCatalog);
    renderSavedSummary();

    const categorySelect = document.getElementById("category-select");
    if (categorySelect) {
      categorySelect.addEventListener("change", (e) => filterMenuByCategory(e.target.value));
    }
  }

  const contactForm = document.getElementById("preorder-form");
  if (contactForm) {
    prefillOrderFromStorage();
    contactForm.addEventListener("submit", validateContactForm);
  }
});
