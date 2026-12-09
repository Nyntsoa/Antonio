// Only Tailwind's base layer (Preflight) is used: the portfolio styles live in assets/src/input.css.
module.exports = {
  content: ["./portfolio_site/templates/**/*.html", "./portfolio_site/static/js/**/*.js"],
  theme: { extend: {} },
  plugins: [],
};
