import type { NextConfig } from "next";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    // The addresses the images had before the port.
    return [
      { source: "/public/:file", destination: "/:file", permanent: true },
    ];
  },
};

export default config;
