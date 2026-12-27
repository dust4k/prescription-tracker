export const storageKey = "prescriptions:" + new URL(".", import.meta.url).pathname;
const version = 1;

export function validate({ name, dosage, quantity }) {
  if (!name.trim()) return { field: "name", message: "Enter a medication name." };
  if (!dosage.trim()) return { field: "dosage", message: "Enter a dosage." };
  if (!/^[0-9]+$/.test(quantity) || !Number.isSafeInteger(Number(quantity)) || Number(quantity) < 1) {
    return { field: "quantity", message: "Enter a positive whole number for the purchase quantity." };
  }
  return null;
}

function isPrescription(item) {
  return item && typeof item.id === "string" && item.id.trim() &&
    typeof item.name === "string" && typeof item.dosage === "string" &&
    Number.isSafeInteger(item.quantity) && !validate(item) &&
    typeof item.selected === "boolean" && Number.isSafeInteger(item.order) && item.order >= 0;
}

export function decode(raw) {
  if (raw === null) return { items: [], invalid: false };
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { items: [], invalid: true };
  }
  if (data?.version !== version || !Array.isArray(data.prescriptions)) {
    return { items: [], invalid: true };
  }

  const ids = new Set();
  const items = data.prescriptions.filter(item => {
    if (!isPrescription(item) || ids.has(item.id)) return false;
    ids.add(item.id);
    return true;
  });
  items.sort((a, b) => a.order - b.order);
  return { items, invalid: items.length !== data.prescriptions.length };
}

export function encode(items) {
  return JSON.stringify({ version, prescriptions: items });
}

export function amount(item) {
  return item.quantity + " เม็ด";
}
