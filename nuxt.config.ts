// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    appScriptUrl: process.env.APPSCRIPT_URL || '',
    public: {
      isCloudConfigured: !!process.env.APPSCRIPT_URL,
    }
  },


  app: {
    head: {
      title: 'Ajal — Atur Jadwal MI',
      meta: [
        { name: 'description', content: 'Aplikasi penjadwalan Madrasah Ibtidaiyah' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap' },
      ],
    },
  },
})
