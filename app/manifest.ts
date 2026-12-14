import type { MetadataRoute } from "next";

/** Lets phones install the app on the home screen and open it full-screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gym Helper",
    short_name: "Gym Helper",
    description: "Train. Log it. Level up.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f4f4f2",
    theme_color: "#f4f4f2",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
