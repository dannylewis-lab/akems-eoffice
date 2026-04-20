import { readFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";

const PROJECT_ID = "akemo-s-e-office";
const cfgPath = join(homedir(), ".config", "configstore", "firebase-tools.json");
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
let TOKEN = cfg.tokens?.access_token;

const FS_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

async function apiFetch(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json", ...(opts.headers||{}) },
  });
  return res.json();
}

// Query users where email == upecstz@gmail.com
const result = await apiFetch(`${FS_BASE}:runQuery`, {
  method: "POST",
  body: JSON.stringify({
    structuredQuery: {
      from: [{ collectionId: "users" }],
      where: { fieldFilter: { field: { fieldPath: "email" }, op: "EQUAL", value: { stringValue: "upecstz@gmail.com" } } },
      limit: 1,
    },
  }),
});

const doc = result.find(r => r.document);
if (!doc) { console.log("User not found"); process.exit(1); }

const docPath = doc.document.name;
await apiFetch(`https://firestore.googleapis.com/v1/${docPath}?updateMask.fieldPaths=must_change_password`, {
  method: "PATCH",
  body: JSON.stringify({ fields: { must_change_password: { booleanValue: true } } }),
});

console.log("✅ upecstz@gmail.com → must_change_password: true");
