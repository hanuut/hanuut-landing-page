export const evaluateHostRedirect = (urlString, { redirectEnabled }) => {
  let url;

  try {
    url = new URL(urlString);
  } catch {
    return { redirect: false };
  }

  const hostname = url.hostname.toLowerCase();
  const isProductionHost =
    hostname === "hanuut.com" || hostname === "www.hanuut.com";

  if (!isProductionHost || redirectEnabled !== true) {
    return { redirect: false };
  }

  const pathname = url.pathname;
  const exactExemptPaths = [
    "/privacy",
    "/terms_and_conditions",
    "/delete_account",
    "/deeplink",
    "/applink",
    "/applink.html",
    "/assetlinks.json",
    "/favicon.ico",
    "/logoPic.png",
    "/manifest.json",
    "/asset-manifest.json",
    "/robots.txt",
  ];

  const exemptPrefixPaths = [
    "/.well-known",
    "/privacy/",
    "/terms_and_conditions/",
    "/delete_account/",
    "/deeplink/",
    "/applink/",
    "/static/",
    "/assets/",
    "/locales/",
  ];

  const exempt =
    exactExemptPaths.includes(pathname) ||
    exemptPrefixPaths.some((prefix) => pathname.startsWith(prefix)) ||
    /\.(?:js|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|json)$/i.test(
      pathname,
    );

  if (exempt) {
    return { redirect: false };
  }

  return {
    redirect: true,
    status: 302,
    location: `https://abridh.hanuut.com${pathname}${url.search}`,
  };
};

const readRedirectSetting = () => {
  if (
    typeof Netlify !== "undefined" &&
    Netlify.env &&
    typeof Netlify.env.get === "function"
  ) {
    return Netlify.env.get("ENABLE_HANUUT_302_REDIRECT") === "true";
  }

  if (typeof Deno !== "undefined" && Deno.env?.get) {
    return Deno.env.get("ENABLE_HANUUT_302_REDIRECT") === "true";
  }

  return false;
};

export default async (request, context) => {
  const decision = evaluateHostRedirect(request.url, {
    redirectEnabled: readRedirectSetting(),
  });

  if (!decision.redirect) {
    return context.next();
  }

  return new Response(null, {
    status: decision.status,
    headers: {
      Location: decision.location,
      "Cache-Control": "no-store",
    },
  });
};
