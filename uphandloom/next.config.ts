import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Deployment: cPanel + Phusion Passenger (app path /uphandloom_app, domain uphandloom.com).
  // "standalone" makes `next build` emit a self-contained .next/standalone/server.js that only
  // needs its own traced node_modules — no full npm install required at runtime. See app.js
  // (project root) and DEPLOYMENT.md for how this is wired together for Passenger.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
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
