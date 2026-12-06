// https://nuxt.com/docs/api/configuration/nuxt-config
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

export default defineNuxtConfig({
  modules: [
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    // 'nuxt3-vuex-module',
    (_options, nuxt) => {
      nuxt.hooks.hook('vite:extendConfig', (config) => {
        // @ts-expect-error Vuetify plugin configuration requires this format
        config.plugins.push(vuetify({ autoImport: true }))
      })
    },
  ],
  devtools: { enabled: true },
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
  },
  runtimeConfig: {
    public: {
      AUTH0_DOMAIN: process.env.AUTH0_DOMAIN,
      AUTH0_CLIENT_ID: process.env.AUTH0_CLIENT_ID,
    },
  },
  srcDir: '.',
  // ...
  build: {
    transpile: ['vuetify'],
  },
  nitro: {
    // 既定は GitHub Pages（デモ版）。Cloud Run 用の同一オリジン配信では NITRO_PRESET=static を指定する
    preset: process.env.NITRO_PRESET || 'github_pages',
  },
  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
  },
})
