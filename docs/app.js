import { amount, decode, encode, storageKey, validate } from "./model.js";

const get = id => document.getElementById(id);
const home = get("home");
const admin = get("admin");
const buy = get("buy");
const drafts = get("drafts");
const choices = get("choices");
const notice = get("notice");
const formError = get("form-error");
let items = [];
let invalidStorage = false;

function message(element, text = "") {
  element.textContent = text;
  element.hidden = !text;
}

function load() {
  try {
    const data = decode(localStorage.getItem(storageKey));
    items = data.items;
    invalidStorage = data.invalid;
    message(notice, data.invalid ? "Some saved data could not be read. Only valid entries are shown." : "");
  } catch {
    message(notice, "Local storage is unavailable. Enable website storage to save prescriptions.");
  }
}

// Keep the current list intact if a write fails, including on selection changes.
function save(next) {
  if (invalidStorage && !confirm("Replace unreadable saved data with this list?")) return false;
  try {
    localStorage.setItem(storageKey, encode(next));
  } catch {
    message(admin.hidden ? notice : formError, "Could not save changes. Check available space and website storage permissions.");
    return false;
  }
  items = next;
  invalidStorage = false;
  message(notice);
  return true;
}

function show(view) {
  for (const section of [home, admin, buy]) section.hidden = section !== view;
  view.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function updateSelection() {
  const count = items.filter(item => item.selected).length;
  get("buy-button").disabled = count === 0;
  get("count").textContent = count;
  get("toggle-all").textContent = count === items.length ? "Clear all" : "Select all";
  choices.querySelectorAll("input").forEach((box, index) => {
    box.checked = items[index].selected;
  });
}

function renderList() {
  get("empty").hidden = items.length !== 0;
  get("medications").hidden = items.length === 0;
  choices.replaceChildren();
  for (const [index, item] of items.entries()) {
    const row = get("choice").content.cloneNode(true);
    row.querySelector(".name").textContent = item.name;
    row.querySelector(".dosage").textContent = item.dosage;
    row.querySelector(".amount").textContent = amount(item);
    row.querySelector("input").addEventListener("change", event => {
      const next = items.slice();
      next[index] = { ...items[index], selected: event.target.checked };
      save(next);
      updateSelection();
    });
    choices.append(row);
  }
  updateSelection();
}

get("toggle-all").addEventListener("click", () => {
  const selected = !items.every(item => item.selected);
  save(items.map(item => ({ ...item, selected })));
  updateSelection();
});

get("buy-button").addEventListener("click", () => {
  const list = get("shopping-list");
  list.replaceChildren();
  for (const item of items.filter(item => item.selected)) {
    const line = document.createElement("li");
    const quantity = document.createElement("span");
    quantity.lang = "th";
    quantity.textContent = amount(item);
    line.append(item.name + " " + item.dosage + " ", quantity);
    list.append(line);
  }
  show(buy);
});

get("back").addEventListener("click", () => show(home));

// Each card is a draft. Its position in the form determines the saved order.
function numberDrafts() {
  get("no-drafts").hidden = drafts.childElementCount > 0;
  Array.from(drafts.children).forEach((card, index) => {
    const title = "Prescription " + (index + 1);
    card.querySelector("h2").textContent = title;
    card.setAttribute("aria-label", title);
    card.querySelector(".up").disabled = index === 0;
    card.querySelector(".down").disabled = index === drafts.childElementCount - 1;
  });
}

function appendDraft(item) {
  const card = get("draft").content.firstElementChild.cloneNode(true);
  card.dataset.id = item?.id ?? crypto.randomUUID();
  card.querySelector(".name").value = item?.name ?? "";
  card.querySelector(".dosage").value = item?.dosage ?? "";
  card.querySelector(".quantity").value = item?.quantity ?? "";

  function move(direction) {
    const other = direction === "up" ? card.previousElementSibling : card.nextElementSibling;
    if (!other) return;
    if (direction === "up") other.before(card);
    else other.after(card);
    numberDrafts();
    const button = card.querySelector("." + direction);
    (button.disabled ? card.querySelector("button:enabled") : button).focus({ preventScroll: true });
    card.scrollIntoView({ block: "nearest" });
  }

  card.querySelector(".up").addEventListener("click", () => move("up"));
  card.querySelector(".down").addEventListener("click", () => move("down"));
  card.querySelector(".delete").addEventListener("click", () => {
    const name = card.querySelector(".name").value.trim() || "this prescription";
    if (!confirm("Delete " + name + " from the list?")) return;
    card.remove();
    message(formError);
    numberDrafts();
  });
  drafts.append(card);
  return card;
}

function openAdmin() {
  message(formError);
  items.forEach(appendDraft);
  if (!items.length) appendDraft();
  numberDrafts();
  show(admin);
}

function closeAdmin() {
  drafts.replaceChildren();
  show(home);
}

get("admin-button").addEventListener("click", openAdmin);
get("start").addEventListener("click", openAdmin);
get("cancel").addEventListener("click", closeAdmin);
get("add").addEventListener("click", () => {
  const card = appendDraft();
  numberDrafts();
  card.querySelector(".name").focus();
  card.scrollIntoView({ block: "nearest" });
});

get("editor").addEventListener("input", event => {
  event.target.removeAttribute("aria-invalid");
  message(formError);
});

get("editor").addEventListener("submit", event => {
  event.preventDefault();
  const next = [];
  for (const card of drafts.children) {
    const fields = {
      name: card.querySelector(".name").value,
      dosage: card.querySelector(".dosage").value,
      quantity: card.querySelector(".quantity").value
    };
    const error = validate(fields);
    if (error) {
      const input = card.querySelector("." + error.field);
      input.setAttribute("aria-invalid", "true");
      message(formError, error.message);
      input.focus();
      input.scrollIntoView({ block: "center" });
      return;
    }
    const id = card.dataset.id;
    next.push({
      id, ...fields, quantity: Number(fields.quantity),
      selected: items.find(item => item.id === id)?.selected ?? false,
      order: next.length
    });
  }
  if (save(next)) {
    renderList();
    closeAdmin();
  }
});

load();
renderList();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
    .catch(() => { get("offline-error").hidden = false; });
} else {
  get("offline-error").hidden = false;
}
