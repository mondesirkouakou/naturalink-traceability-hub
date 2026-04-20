// Post-build: injecte le Worker custom dans dist/server/
import { readFileSync, writeFileSync, copyFileSync } from "fs";
import { resolve } from "path";

const distServer = resolve("dist/server");

// 1. Copier src/worker.js → dist/server/naturalink.js
copyFileSync(resolve("src/worker.js"), resolve(distServer, "naturalink.js"));

// 2. Mettre à jour dist/server/wrangler.json pour pointer sur naturalink.js
const wranglerPath = resolve(distServer, "wrangler.json");
const wrangler = JSON.parse(readFileSync(wranglerPath, "utf-8"));
wrangler.main = "naturalink.js";
writeFileSync(wranglerPath, JSON.stringify(wrangler, null, 2));

console.log("✅ Custom Worker entry (naturalink.js) configuré dans dist/server/");
