import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/data/site.ts';

export default defineConfig({
  // PLACEHOLDER: domain produksi lives in SITE.url (CODE_PRINCIPLES §21)
  site: SITE.url,
  output: 'static',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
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
