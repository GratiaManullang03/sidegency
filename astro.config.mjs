import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { ERROR_CODES } from './src/data/errors.ts';
import { SITE } from './src/data/site.ts';
import { DEFAULT_STYLE, errorPath, STYLES, stylePath } from './src/data/styles.ts';

/** Gives every style in data/styles.ts its routes; the default one gets `/`, `/404` and so on. */
const styleRoutes = {
  name: 'style-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      for (const { id, home, error } of STYLES) {
        injectRoute({ pattern: stylePath(id), entrypoint: home });
        for (const code of ERROR_CODES) {
          injectRoute({ pattern: errorPath(code, id), entrypoint: error });
        }
      }
    },
  },
};

/** Only public addresses: no error page, and not the file behind the second style. */
const isPublic = (/** @type {string} */ page) => {
  const { pathname } = new URL(page);
  return STYLES.every(
    ({ id }) =>
      !ERROR_CODES.some((code) => pathname.startsWith(errorPath(code, id))) &&
      (id === DEFAULT_STYLE || !pathname.startsWith(stylePath(id))),
  );
};

export default defineConfig({
  // PLACEHOLDER: domain produksi lives in SITE.url (CODE_PRINCIPLES §21)
  site: SITE.url,
  output: 'static',
  integrations: [styleRoutes, sitemap({ filter: isPublic })],
  vite: { plugins: [tailwindcss()] },
  env: {
    schema: {
      PUBLIC_FORM_ENDPOINT: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
        url: true,
      }),
    },
  },
});
