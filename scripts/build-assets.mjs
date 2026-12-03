import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('portfolio_site/static/js/vendor', { recursive: true });
for (const name of ['gsap.min.js', 'ScrollTrigger.min.js']) {
  await copyFile(`node_modules/gsap/dist/${name}`, `portfolio_site/static/js/vendor/${name}`);
}
console.log('Local GSAP and ScrollTrigger assets ready.');
