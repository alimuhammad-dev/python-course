import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({base:'./',plugins:[tailwindcss(),{name:'portfolio-tailwind-entry',transformIndexHtml(html){return html.replace('./src/main.js','./src/vite-entry.js')}}]});
