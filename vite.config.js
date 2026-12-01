import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// `base` debe coincidir con el nombre del WAR (finanzas-personales-front.war → /finanzas-personales-front/).
// En `npm run dev` también se sirve bajo esa ruta: http://localhost:5173/finanzas-personales-front/
export default defineConfig({
  plugins: [react()],
  base: '/finanzas-personales-front/',
})
