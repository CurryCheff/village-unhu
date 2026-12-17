import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Tailwind is only used by the dashboard (src/dashboard/). The public site keeps styles.css.
// See src/dashboard/dashboard.css for how Tailwind is kept away from the public pages.
export default defineConfig({
  plugins: [tailwindcss()],
});
