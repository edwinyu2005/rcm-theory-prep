import fs from "node:fs/promises";
import path from "node:path";

const rawVersion = process.argv[2] || String(Date.now());
const version = rawVersion.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 12) || String(Date.now());
const distDir = path.resolve(process.cwd(), process.argv[3] || "dist");

async function stamp() {
  const indexPath = path.join(distDir, "index.html");
  let html = await fs.readFile(indexPath, "utf8");
  html = html
    .replace(/(["'])\.\/styles\.css(?:\?[^"']*)?\1/g, `$1./styles.css?v=${version}$1`)
    .replace(/(["'])\.\/js\/app\.js(?:\?[^"']*)?\1/g, `$1./js/app.js?v=${version}$1`);
  await fs.writeFile(indexPath, html, "utf8");

  const jsDir = path.join(distDir, "js");
  const entries = await fs.readdir(jsDir, { withFileTypes: true });
  let count = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".js")) continue;
    const filePath = path.join(jsDir, entry.name);
    const src = await fs.readFile(filePath, "utf8");
    const stamped = src.replace(
      /from\s+(["'])(\.\/[^"']+?\.js)(?:\?[^"']*)?\1/g,
      `from $1$2?v=${version}$1`
    );
    if (stamped !== src) {
      await fs.writeFile(filePath, stamped, "utf8");
      count++;
    }
  }

  console.log(`Stamped dist/ assets with ?v=${version} (${count} JS modules updated)`);
}

stamp().catch((err) => {
  console.error("Failed to stamp dist/ assets:", err);
  process.exit(1);
});
