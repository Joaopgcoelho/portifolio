import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const cleanPortfolioPages = [
  ...["design-systems","product-design","design-ops","freelance","theme-studio","perfil"].flatMap(p=>["/"+p,"/en/"+p]),
  "/",
  "/about",
  "/design-system",
  "/sitemap",
  "/lift-case",
  "/case",
  "/lab-virtual",
  "/lxd-creator",
  "/lumi",
  "/cubicare",
  "/en/",
  "/en/about",
  "/en/design-system",
  "/en/sitemap",
  "/en/lift-case",
  "/en/case",
  "/en/lab-virtual",
  "/en/lxd-creator",
  "/en/lumi",
  "/en/cubicare",
];

const htmlPortfolioPages = [
  ...["theme-studio","perfil"].flatMap(p=>["/"+p+".html","/en/"+p+".html"]),
  "/index.html",
  "/about.html",
  "/design-system.html",
  "/sitemap.html",
  "/lift-case.html",
  "/case.html",
  "/lab-virtual.html",
  "/lxd-creator.html",
  "/lumi.html",
  "/cubicare.html",
  "/en/index.html",
  "/en/about.html",
  "/en/design-system.html",
  "/en/sitemap.html",
  "/en/lift-case.html",
  "/en/case.html",
  "/en/lab-virtual.html",
  "/en/lxd-creator.html",
  "/en/lumi.html",
  "/en/cubicare.html",
];

function canonicalPath(pathname) {
  if (pathname === "/index.html") return "/";
  if (pathname === "/en/index.html") return "/en/";
  return pathname.replace(/\.html$/, "");
}

function assetBinding() {
  return {
    fetch: async (request) => {
      const pathname = new URL(request.url).pathname;
      if (htmlPortfolioPages.includes(pathname)) {
        return new Response(null, {
          status: 307,
          headers: { location: canonicalPath(pathname) },
        });
      }
      if (!cleanPortfolioPages.includes(pathname)) {
        return new Response("Not found", { status: 404 });
      }
      return new Response(`<html><body data-route="${pathname}">Portfolio page</body></html>`, {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    },
  };
}

test("serves the portfolio entry page directly at the root", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: assetBinding(),
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.match(await response.text(), /data-route="\/"/);
});

test("serves every extensionless portfolio page from the Assets binding", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("routes", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const env = {
    ASSETS: assetBinding(),
  };

  for (const pathname of cleanPortfolioPages) {
    const response = await worker.fetch(
      new Request(`http://localhost${pathname}`, { headers: { accept: "text/html" } }),
      env,
      { waitUntil() {}, passThroughOnException() {} },
    );

    assert.equal(response.status, 200, pathname);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i, pathname);
    assert.match(await response.text(), new RegExp(`data-route="${pathname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), pathname);
  }
});

test("keeps legacy .html links compatible through canonical redirects", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("legacy-routes", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: assetBinding() };

  for (const pathname of htmlPortfolioPages) {
    const response = await worker.fetch(
      new Request(`http://localhost${pathname}`, { headers: { accept: "text/html" } }),
      env,
      { waitUntil() {}, passThroughOnException() {} },
    );

    assert.equal(response.status, 307, pathname);
    assert.equal(new URL(response.headers.get("location"), "http://localhost").pathname, canonicalPath(pathname), pathname);
  }
});

test("includes the interactive token simulator in both languages", () => {
  for (const pathname of ["public/index.html", "public/en/index.html"]) {
    const html = fs.readFileSync(pathname, "utf8");
    assert.match(html, /data-token-simulator/);
    assert.equal((html.match(/data-brand="(?:lift|ibmec|estacio|idomed)"/g) ?? []).length, 4);
    assert.equal((html.match(/data-token="(?:primary|secondary|warning|error)"/g) ?? []).length, 4);
    assert.equal((html.match(/type="color"/g) ?? []).length, 4);
  }

  const script = fs.readFileSync("public/script.js", "utf8");
  assert.match(script, /const brandThemes =/);
  assert.match(script, /--sim-\$\{token\}/);
  assert.match(script, /Personalizado/);
});
