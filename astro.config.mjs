import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/data/site.ts';
import { STYLES, stylePath } from './src/data/styles.ts';

/** Gives every style in data/styles.ts its route; the default one gets `/`. */
const styleRoutes = {
  name: 'style-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      for (const { id, entrypoint } of STYLES) injectRoute({ pattern: stylePath(id), entrypoint });
    },
  },
};

export default defineConfig({
  // PLACEHOLDER: domain produksi lives in SITE.url (CODE_PRINCIPLES §21)
  site: SITE.url,
  output: 'static',
  integrations: [styleRoutes, sitemap({ filter: (page) => !page.includes('/404') })],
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
