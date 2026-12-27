import test from "node:test";
import assert from "node:assert/strict";
import { amount, decode, encode, validate } from "../docs/model.js";

const item = {
  id: "example", name: "Telmisartan", dosage: "80 mg",
  quantity: 60, selected: true, order: 0
};

test("require text and a positive whole number without coercing invalid input", () => {
  for (const field of ["name", "dosage"]) {
    assert.equal(validate({ ...item, [field]: "   " }).field, field);
  }
  for (const quantity of ["", " ", "0", "00", "-1", "2.5", "1e2", "10 mg", "0x10", "9007199254740992"]) {
    assert.equal(validate({ ...item, quantity }).field, "quantity");
  }
  assert.equal(validate({ ...item, quantity: "1" }), null);
  assert.equal(validate({ ...item, quantity: "060" }), null);
  assert.equal(amount(item), "60 เม็ด");
});

test("preserve exact text, IDs and selections, and restore display order", () => {
  const second = {
    ...item, id: "two", name: "  Example  B ", dosage: " 1.5  mg / 5 mL ", selected: false, order: 1
  };
  const stored = encode([second, item]);
  assert.equal(JSON.parse(stored).version, 1);
  assert.deepEqual(decode(stored), { items: [item, second], invalid: false });
});

test("start empty and flag corrupt or unsupported storage", () => {
  assert.deepEqual(decode(null), { items: [], invalid: false });
  for (const raw of ["", "bad", "null", "{}", '{"version":2,"prescriptions":[]}']) {
    assert.deepEqual(decode(raw), { items: [], invalid: true });
  }
});

test("keep valid records while skipping duplicate IDs and invalid data", () => {
  const invalid = [null, item, ...[
    { id: "" }, { name: 3 }, { dosage: " " }, { quantity: 0 }, { quantity: "3" },
    { selected: 1 }, { order: -1 }
  ].map(fields => ({ ...item, id: "other", ...fields }))];
  assert.deepEqual(decode(encode([item, ...invalid])), { items: [item], invalid: true });
});
