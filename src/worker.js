// Custom Cloudflare Worker entry — Naturalink
// Intercepte /api/shortcut et passe tout le reste à TanStack Start

function xmlEscape(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wfTextToken(value) {
  const v = xmlEscape(value);
  return (
    "<dict>\n\t\t\t\t\t<key>Value</key>\n\t\t\t\t\t<dict>\n" +
    "\t\t\t\t\t\t<key>attachmentsByRange</key>\n\t\t\t\t\t\t<dict/>\n" +
    "\t\t\t\t\t\t<key>string</key>\n\t\t\t\t\t\t<string>" + v + "</string>\n" +
    "\t\t\t\t\t</dict>\n\t\t\t\t\t<key>WFSerializationType</key>\n" +
    "\t\t\t\t\t<string>WFTextTokenString</string>\n\t\t\t\t</dict>"
  );
}

function generateShortcut(url, name) {
  const instructions =
    "\u2705 URL Naturalink copi\u00e9e !\n\n" + url +
    "\n\nDans NFC Tools :\n1. \u00c9criture\n2. Ajouter un enregistrement \u2192 URL\n" +
    "3. Maintenez le champ URL \u2192 Coller\n4. OK \u2192 \u00c9crire\n5. Approchez l'iPhone du sticker NFC";

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n' +
    '<plist version="1.0">\n<dict>\n' +
    '\t<key>WFWorkflowActions</key>\n\t<array>\n' +
    // Action 1 — setclipboard
    '\t\t<dict>\n\t\t\t<key>WFWorkflowActionIdentifier</key>\n' +
    '\t\t\t<string>is.workflow.actions.setclipboard</string>\n' +
    '\t\t\t<key>WFWorkflowActionParameters</key>\n\t\t\t<dict>\n' +
    '\t\t\t\t<key>WFInput</key>\n\t\t\t\t' + wfTextToken(url) + '\n\t\t\t</dict>\n\t\t</dict>\n' +
    // Action 2 — showresult
    '\t\t<dict>\n\t\t\t<key>WFWorkflowActionIdentifier</key>\n' +
    '\t\t\t<string>is.workflow.actions.showresult</string>\n' +
    '\t\t\t<key>WFWorkflowActionParameters</key>\n\t\t\t<dict>\n' +
    '\t\t\t\t<key>Text</key>\n\t\t\t\t' + wfTextToken(instructions) + '\n\t\t\t</dict>\n\t\t</dict>\n' +
    // Action 3 — openurl (NFC Tools)
    '\t\t<dict>\n\t\t\t<key>WFWorkflowActionIdentifier</key>\n' +
    '\t\t\t<string>is.workflow.actions.openurl</string>\n' +
    '\t\t\t<key>WFWorkflowActionParameters</key>\n\t\t\t<dict>\n' +
    '\t\t\t\t<key>WFInput</key>\n\t\t\t\t' + wfTextToken('nfctools://') + '\n\t\t\t</dict>\n\t\t</dict>\n' +
    '\t</array>\n' +
    '\t<key>WFWorkflowClientVersion</key>\n\t<string>1268</string>\n' +
    '\t<key>WFWorkflowHasOutputFallback</key>\n\t<false/>\n' +
    '\t<key>WFWorkflowIcon</key>\n\t<dict>\n' +
    '\t\t<key>WFWorkflowIconGlyphNumber</key>\n\t\t<integer>59514</integer>\n' +
    '\t\t<key>WFWorkflowIconStartColor</key>\n\t\t<integer>946986751</integer>\n\t</dict>\n' +
    '\t<key>WFWorkflowImportQuestions</key>\n\t<array/>\n' +
    '\t<key>WFWorkflowInputContentItemClasses</key>\n\t<array/>\n' +
    '\t<key>WFWorkflowMinimumClientVersion</key>\n\t<integer>900</integer>\n' +
    '\t<key>WFWorkflowMinimumClientVersionString</key>\n\t<string>900</string>\n' +
    '\t<key>WFWorkflowName</key>\n\t<string>NFC \u2014 ' + xmlEscape(name) + '</string>\n' +
    '\t<key>WFWorkflowOutputContentItemClasses</key>\n\t<array/>\n' +
    '\t<key>WFWorkflowTypes</key>\n\t<array/>\n' +
    '</dict>\n</plist>'
  );
}

export { createServerEntry } from "./index.js";
import { default as _tanstack } from "./index.js";

export default {
  async fetch(request, env, ctx) {
    const reqUrl = new URL(request.url);

    if (reqUrl.pathname === "/api/shortcut") {
      const nfcUrl = reqUrl.searchParams.get("url") ?? "";
      const name = reqUrl.searchParams.get("name") ?? "Produit";
      return new Response(generateShortcut(nfcUrl, name), {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": 'attachment; filename="naturalink-nfc.shortcut"',
          "Cache-Control": "no-cache",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    return _tanstack.fetch(request, env, ctx);
  },
};
