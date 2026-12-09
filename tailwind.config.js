// Tailwind only supplies its base reset (Preflight); the site's styles live in assets/src/input.css.
module.exports = {
  content: ["./portfolio_site/templates/**/*.html", "./portfolio_site/static/js/**/*.js"],
  theme: { extend: {} },
  plugins: [],
};
