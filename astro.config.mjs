// @ts-check
import { defineConfig, fontProviders } from "astro/config";

// Fonts: the Figma uses Suisse Intl (trial), Akzidenz-Grotesk Pro Condensed and Baskerville.
// Until the licensed web fonts are supplied, these Google fonts stand in. Swap them here only.
export default defineConfig({
  site: "https://mood.mt",
  trailingSlash: "always",
  fonts: [
    { provider: fontProviders.google(), name: "Inter Tight", cssVariable: "--font-sans", weights: ["300", "400", "500", "600", "700"], fallbacks: ["system-ui", "sans-serif"] },
    { provider: fontProviders.google(), name: "Roboto Condensed", cssVariable: "--font-condensed", weights: ["400", "500", "700"], fallbacks: ["Arial Narrow", "sans-serif"] },
    { provider: fontProviders.google(), name: "Baskervville", cssVariable: "--font-serif", weights: ["400"], styles: ["italic"], fallbacks: ["Baskerville", "Georgia", "serif"] },
  ],
});
