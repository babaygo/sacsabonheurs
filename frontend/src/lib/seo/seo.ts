export const SITE_URL = process.env.NEXT_PUBLIC_URL_FRONT ?? "https://sacsabonheurs.fr";
export const BRAND_NAME = "Sacs à Bonheurs";
export const LOGO_URL = `${SITE_URL}/assets/sacs-a-bonheurs-logo.png`;

export const DEFAULT_OG_IMAGE = {
    url: "/assets/og_image.jpg",
    width: 1200,
    height: 628,
    alt: BRAND_NAME,
};

export const DEFAULT_OPEN_GRAPH = {
    type: "website" as const,
    siteName: BRAND_NAME,
    locale: "fr_FR",
    images: [DEFAULT_OG_IMAGE],
};
