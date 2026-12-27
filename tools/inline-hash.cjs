const fs = require("fs");
const crypto = require("crypto");
const html = fs.readFileSync("index.html", "utf8");
const m = html.match(/<script>([\s\S]*?)<\/script>/);
console.log("sha256-" + crypto.createHash("sha256").update(m[1]).digest("base64"));

