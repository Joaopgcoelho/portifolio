import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const repositoryRoot = process.cwd();
const pagesBase = "/portifolio/";
const htmlFiles = [
  ...fs.readdirSync(repositoryRoot).filter((file) => file.endsWith(".html")),
  ...fs.readdirSync(path.join(repositoryRoot, "en"))
    .filter((file) => file.endsWith(".html"))
    .map((file) => path.join("en", file)),
];

function localTarget(sourceFile, reference) {
  const clean = reference.split(/[?#]/)[0];
  if (!clean || /^(?:https?:|mailto:|tel:|data:|javascript:)/.test(clean)) return null;

  if (clean.startsWith("/") && !clean.startsWith(pagesBase)) {
    throw new Error(`${sourceFile}: caminho fora do GitHub Pages: ${reference}`);
  }

  if (clean.startsWith(pagesBase)) {
    return path.join(repositoryRoot, clean.slice(pagesBase.length));
  }

  return path.resolve(repositoryRoot, path.dirname(sourceFile), clean);
}

const failures = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(repositoryRoot, file), "utf8");
  const references = [...html.matchAll(/(?:href|src)=["']([^"']+)["']/g)]
    .map((match) => match[1]);

  for (const reference of references) {
    try {
      const target = localTarget(file, reference);
      if (target && !fs.existsSync(target)) failures.push(`${file}: ${reference}`);
    } catch (error) {
      failures.push(error.message);
    }
  }
}

const stylesheet = fs.readFileSync(path.join(repositoryRoot, "styles.css"), "utf8");
for (const match of stylesheet.matchAll(/url\(["']?(\/[^"')]+)["']?\)/g)) {
  try {
    const target = localTarget("styles.css", match[1]);
    if (target && !fs.existsSync(target)) failures.push(`styles.css: ${match[1]}`);
  } catch (error) {
    failures.push(error.message);
  }
}

const index = fs.readFileSync(path.join(repositoryRoot, "index.html"), "utf8");
assert.match(index, /João Paulo Gonçalves/);
assert.match(index, /work-grid/);
assert.equal((index.match(/class="pick"/g) || []).length, 6);
assert.match(index, /playground.js/);
assert.doesNotMatch(index, /Portfólio profissional de João Paulo Gonçalves, Design Specialist/);
assert.deepEqual(failures, []);

console.log(`GitHub Pages validado: ${htmlFiles.length} páginas e todos os recursos internos resolvidos.`);

