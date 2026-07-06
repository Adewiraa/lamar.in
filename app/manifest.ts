import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lamar.in",
    short_name: "Lamar.in",
    description: "Personal jobseeker CRM dalam satu genggaman smartphone.",
    start_url: "/",
    display: "standalone",
    background_color: "#101820",
    theme_color: "#101820",
    orientation: "portrait",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
