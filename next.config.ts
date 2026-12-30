import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static Export: baut die App zu reinen HTML/CSS/JS-Dateien, kein Node-Server
  // nötig (läuft auf klassischem Shared Hosting wie Hostinger). Deshalb keine
  // Server Components/Actions, keine Middleware, keine Route Handler verwenden.
  output: "export",
  // Erzeugt z.B. "login/index.html" statt "login.html" – klassische
  // Webserver (Apache/LiteSpeed bei Hostinger) liefern bei "/login/" sonst
  // einen 403, weil es dort keinen Ordner mit index.html gibt.
  trailingSlash: true,
  images: {
    // next/image-Serveroptimierung braucht einen laufenden Server, den es im
    // Static Export nicht gibt.
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
