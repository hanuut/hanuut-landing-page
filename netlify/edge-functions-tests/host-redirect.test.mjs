import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const testDir = dirname(fileURLToPath(import.meta.url));
const moduleUrl = pathToFileURL(resolve(testDir, "../../netlify/edge-functions/host-redirect.js"));

const loadEvaluateHostRedirect = async () => {
  try {
    const loaded = await import(moduleUrl.href);
    return loaded.evaluateHostRedirect;
  } catch {
    const source = await readFile(moduleUrl, "utf8");
    const context = vm.createContext({
      URL,
      Netlify: { env: { get: () => "false" } },
      Deno: undefined,
      Response,
    });
    const transformed = source
      .replace(
        "export const evaluateHostRedirect",
        "const evaluateHostRedirect",
      )
      .replace(
        "export default async",
        "const __defaultHandler = async",
      );
    vm.runInContext(`${transformed}\n;evaluateHostRedirect`, context);
    const result = vm.runInContext(
      `${source
        .replace(
          "export const evaluateHostRedirect",
          "const evaluateHostRedirect",
        )
        .replace("export default async", "const __defaultHandler = async")}\n evaluateHostRedirect`,
      context,
    );
    return (url, options) => {
      const location = result(url, options);
      return JSON.parse(JSON.stringify(location));
    };
  }
};

const evaluateHostRedirect = await loadEvaluateHostRedirect();

const assertRedirect = (url, location) => {
  assert.equal(evaluateHostRedirect(url, { redirectEnabled: true }).redirect, true);
  assert.equal(
    evaluateHostRedirect(url, { redirectEnabled: true }).location,
    location,
  );
};

test("hanuut.com root redirects when enabled", () => {
  assertRedirect("https://hanuut.com/", "https://abridh.hanuut.com/");
});

test("www.hanuut.com esuuq redirects when enabled", () => {
  assertRedirect(
    "https://www.hanuut.com/esuuq",
    "https://abridh.hanuut.com/esuuq",
  );
});

test("abridh path and search string are preserved", () => {
  assertRedirect(
    "https://hanuut.com/abridh?lang=fr",
    "https://abridh.hanuut.com/abridh?lang=fr",
  );
});

test("all well-known, legal, deep-link, app-link, and static paths pass through", () => {
  const exemptPaths = [
    "/.well-known/apple-app-site-association",
    "/.well-known/assetlinks.json",
    "/privacy",
    "/privacy/",
    "/privacy/legal",
    "/terms_and_conditions",
    "/terms_and_conditions/",
    "/delete_account",
    "/delete_account/",
    "/deeplink/shop/test",
    "/applink/product/1",
    "/applink",
    "/applink.html",
    "/assetlinks.json",
    "/static/js/main.js",
    "/assets/images/logo.png",
    "/locales/fr/translation.json",
    "/logoPic.png",
    "/favicon.ico",
    "/manifest.json",
    "/asset-manifest.json",
    "/robots.txt",
    "/bundle.js",
    "/styles.css",
    "/image.webp",
  ];

  for (const host of ["hanuut.com", "www.hanuut.com"]) {
    for (const path of exemptPaths) {
      const decision = evaluateHostRedirect(`https://${host}${path}`, {
        redirectEnabled: true,
      });
      assert.equal(decision.redirect, false, `${host}${path}`);
    }
  }
});

test("disabled safety switch does not redirect", () => {
  const decision = evaluateHostRedirect("https://hanuut.com/", {
    redirectEnabled: false,
  });
  assert.equal(decision.redirect, false);
});

test("other hosts pass through", () => {
  for (const url of [
    "https://abridh.hanuut.com/",
    "https://abrid.hanuut.com/",
    "https://deploy-preview-42--hanuut.netlify.app/",
    "http://localhost:3000/",
  ]) {
    const decision = evaluateHostRedirect(url, { redirectEnabled: true });
    assert.equal(decision.redirect, false, url);
  }
});
