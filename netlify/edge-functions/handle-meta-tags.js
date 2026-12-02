const buildJsonLdBlock = (schema) => {
  if (!schema) return "";
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
};

const ENABLE_LEGACY_ECOSYSTEM_META = false;
const ENABLE_CAREERS_META = false;

// Careers Metadata Dictionary for Edge Rendering
const CAREERS_ROLES_META = {
  "senior-mobile-systems-engineer": {
    title: "Senior Mobile Systems Engineer (Flutter) | Abridh & Hanuut",
    description: "Rejoignez l'équipe Abridh à Béjaïa. Développez et optimisez les applications mobiles Flutter (Passager & Capitaine) pour la mobilité en Algérie. Statut Auto-Entrepreneur préféré.",
  },
  "technical-lead-backend": {
    title: "Technical Lead / Senior Backend Engineer (NestJS) | Abridh & Hanuut",
    description: "Prenez en charge l'architecture backend NestJS & MongoDB de la plateforme Abridh à Béjaïa. Algorithmes de dispatching en temps réel et haute disponibilité.",
  },
  "launch-operations-coordinator": {
    title: "Coordinateur des Opérations & Lancement (Béjaïa) | Abridh",
    description: "Rejoignez l'équipe fondatrice sur le terrain à Béjaïa. Onboarding des Capitaines, inspections des véhicules et coordination du lancement commercial.",
  },
};

export default async (request, context) => {
  const url = new URL(request.url);
  const path = url.pathname;

  let metaData = {
    title: "Abrid | Abridh | Mobilité Quotidienne",
    description:
      "Découvrez Abrid à Béjaïa : une plateforme digitale de coordination de missions contre récompense.",
    image: `${url.origin}/logoPic.png`,
    url: "https://abridh.hanuut.com",
    jsonLdBlock: "",
  };

  // --- CAREERS ROUTES (Main hub & specific job slugs) ---
  if (ENABLE_CAREERS_META && path.startsWith("/careers")) {
    const slug = path.split("/careers/")[1]?.replace(/\/$/, "");

    if (slug && CAREERS_ROLES_META[slug]) {
      const role = CAREERS_ROLES_META[slug];
      metaData.title = role.title;
      metaData.description = role.description;
      metaData.image = `${url.origin}/static/abridh-careers.png`;
      metaData.jsonLdBlock = buildJsonLdBlock({
        "@context": "https://schema.org/",
        "@type": "JobPosting",
        title: role.title,
        description: role.description,
        hiringOrganization: {
          "@type": "Organization",
          name: "Abridh by Hanuut",
          sameAs: "https://hanuut.com",
          logo: `${url.origin}/logoPic.png`,
        },
        jobLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Béjaïa",
            addressRegion: "Béjaïa",
            addressCountry: "DZ",
          },
        },
      });
    } else {
      metaData.title = "Rejoignez l'équipe | Recrutement Abridh & Hanuut (Béjaïa)";
      metaData.description =
        "Opportunités d'ingénierie et d'opérations pour le lancement d'Abridh en Algérie. Statut Auto-Entrepreneur (ANAE) privilégié.";
      metaData.image = `${url.origin}/static/abridh-careers.png`;
    }
  }
  // --- MOBILITY & ABRIDH ROUTES ---
  else if (path.startsWith("/tawsila") || path.startsWith("/abrid")) {
    metaData.title = "Abrid | La mobilité communautaire, simplement (Béjaïa)";
    metaData.description =
      "Découvrez Abrid à Béjaïa. Coordonnez vos déplacements, partagez vos trajets et participez aux frais avec une communauté de membres.";
    metaData.image = `${url.origin}/static/abridh.png`;
    metaData.jsonLdBlock = buildJsonLdBlock({
      "@context": "https://schema.org/",
      "@type": "SoftwareApplication",
      name: "Abrid by Hanuut",
      operatingSystem: "Android, iOS",
      applicationCategory: "TravelApplication",
      image: `${url.origin}/static/abridh.png`,
      description: metaData.description,
      areaServed: {
        "@type": "AdministrativeArea",
        name: "Béjaïa, Algeria",
      },
    });
  }
  
  // --- AURAS LAB storefront ---
  else if (ENABLE_LEGACY_ECOSYSTEM_META && (path === "/aurasLab" || path === "/aurasLab/")) {
    metaData.title = "AURAS LAB | Custom Print-On-Demand Streetwear in Algeria";
    metaData.description =
      "Design your own hoodies, tees, totes and more. Upload your artwork, customize it live, and we print and ship anywhere in Algeria.";
    metaData.image = `${url.origin}/static/auras-lab.png`;
  }
  // --- AURAS LAB individual product pages ---
  else if (ENABLE_LEGACY_ECOSYSTEM_META && path.startsWith("/aurasLab/")) {
    const sku = path.split("/aurasLab/")[1]?.replace(/\/$/, "");
    if (sku && sku !== "studio" && sku !== "collab") {
      try {
        const apiResponse = await fetch(
          `https://api.hanuut.com/global-product/sku/${encodeURIComponent(sku)}`
        );
        if (apiResponse.ok) {
          const product = await apiResponse.json();
          const imgId =
            product?.availabilities?.[0]?.imageId || product?.images?.[0];
          const imageUrl = imgId
            ? `https://api.hanuut.com/image/raw/${imgId}`
            : metaData.image;
          const prices = (product?.availabilities || [])
            .flatMap((av) => (av.sizes || []).map((s) => s.sellingPrice))
            .filter((p) => typeof p === "number" && p > 0);

          if (product?.name) metaData.title = `${product.name} | AURAS LAB`;
          if (product?.shortDescription)
            metaData.description = product.shortDescription;
          metaData.image = imageUrl;
          metaData.jsonLdBlock = buildJsonLdBlock({
            "@context": "https://schema.org/",
            "@type": "Product",
            name: product?.name,
            brand: { "@type": "Brand", name: "AURAS LAB" },
            description: product?.shortDescription || product?.name,
            image: imageUrl,
            offers: prices.length
              ? {
                  "@type": "AggregateOffer",
                  priceCurrency: "DZD",
                  lowPrice: Math.min(...prices),
                  highPrice: Math.max(...prices),
                  offerCount: prices.length,
                  availability: "https://schema.org/InStock",
                }
              : undefined,
          });
        }
      } catch (error) {
        console.log(
          "Edge Function: Failed to fetch AURAS LAB product, falling back to default meta.",
        );
      }
    }
  }

  const adPattern = new URLPattern({ pathname: "/deeplink/ad/:adId" });
  const adMatch = adPattern.exec(url);

  if (ENABLE_LEGACY_ECOSYSTEM_META && adMatch) {
    const adId = adMatch.pathname.groups.adId;
    const API_URL = "https://api.hanuut.com";
    try {
      const apiResponse = await fetch(`${API_URL}/market/ads/${adId}`, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      if (apiResponse.ok) {
        const adData = await apiResponse.json();
        if (adData.name) metaData.title = `${adData.name} | Hanuut Market`;
        if (adData.shortDescription)
          metaData.description = adData.shortDescription;
        if (adData.images && adData.images.length > 0) {
          metaData.image = `${API_URL}/image/raw/${adData.images[0]}`;
        }
      }
    } catch (error) {
      console.log(
        "Edge Function: Failed to fetch ad data, falling back to default meta.",
      );
    }
  }

  const response = await context.next();
  const pageHtml = await response.text();

  const updatedHtml = pageHtml
    .replaceAll("__META_TITLE__", metaData.title)
    .replaceAll("__META_DESCRIPTION__", metaData.description)
    .replaceAll("__META_IMAGE__", metaData.image)
    .replaceAll("__META_URL__", metaData.url)
    .replaceAll("<!-- __META_JSONLD_BLOCK__ -->", metaData.jsonLdBlock);

  return new Response(updatedHtml, {
    headers: response.headers,
    status: response.status,
  });
};

export const config = {
  path: "/*",
  excludedPath: [
    "/*.css",
    "/*.js",
    "/*.ico",
    "/*.svg",
    "/*.png",
    "/*.webp",
    "/*.gif",
    "/*.woff*",
    "/static/*",
    "/assets/*",
    "/.well-known/*",
    "/applink/*",
    "/applink.html",
    "/assetlinks.json",
  ],
};