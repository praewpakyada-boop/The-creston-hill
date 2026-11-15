const path = require("node:path");

// Vite runs from the repository root while the web app and Tailwind config
// live in frontend/. Explicit resolution prevents Tailwind from silently
// falling back to a default, empty content configuration.
module.exports = {
  plugins: {
    tailwindcss: {
      config: path.resolve(__dirname, "tailwind.config.js"),
    },
    autoprefixer: {},
  },
};
