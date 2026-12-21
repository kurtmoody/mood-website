// @ts-check
import { defineConfig, fontProviders } from "astro/config";

// Fonts: the Figma uses Suisse Intl, Akzidenz-Grotesk Pro Condensed and Baskerville.
// Suisse Intl is licensed and self-hosted: see src/styles/fonts.css (it sets --font-sans).
// The other two are Google stand-ins until their licensed web fonts are supplied.
export default defineConfig({
  site: "https://mood.mt",
  trailingSlash: "always",
  fonts: [
    { provider: fontProviders.google(), name: "Roboto Condensed", cssVariable: "--font-condensed", weights: ["400", "500", "700"], fallbacks: ["Arial Narrow", "sans-serif"] },
    { provider: fontProviders.google(), name: "Baskervville", cssVariable: "--font-serif", weights: ["400"], styles: ["italic"], fallbacks: ["Baskerville", "Georgia", "serif"] },
  ],
});
