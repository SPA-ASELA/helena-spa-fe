// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'https://api.helenaspa.lk',
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || '',
      turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || '',
      requireEmailVerification: process.env.NUXT_PUBLIC_REQUIRE_EMAIL_VERIFICATION !== 'false',
    },
  },

  colorMode: {
    preference: 'light',
  },

  modules: [
    '@nuxt/ui',
    '@nuxtjs/tailwindcss',
    'nuxt-swiper',
    '@nuxt/image',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    'nuxt-schema-org',
  ],

  routeRules: {
    '/login': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/register': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/verify-email': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/forgot-password': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/reset-password': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/profile': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/admin': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/admin/**': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/blog/write': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/blog/edit/**': { robots: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
  },

  // @ts-ignore - augmented by @nuxtjs/seo module
  site: {
    url: 'https://helenaspa.lk',
    name: 'Helena Spa',
    description:
      'Helena Spa is a serene Ayurvedic spa in Ella, Sri Lanka offering traditional massage in Ella, Shirodhara, facials, and holistic wellness treatments.',
    defaultLocale: 'en',
  },

  // @ts-ignore - augmented by @nuxtjs/robots module
  robots: {
    disallow: [
      '/admin',
      '/profile',
      '/login',
      '/register',
      '/verify-email',
      '/forgot-password',
      '/reset-password',
      '/blog/write',
      '/blog/edit',
    ],
    sitemap: 'https://helenaspa.lk/sitemap.xml',
  },

  // @ts-ignore - augmented by @nuxtjs/sitemap module
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: [
      '/admin',
      '/admin/**',
      '/profile',
      '/login',
      '/register',
      '/verify-email',
      '/forgot-password',
      '/reset-password',
      '/blog/write',
      '/blog/edit/**',
    ],
    urls: [
      { loc: '/', priority: 1.0, changefreq: 'weekly' },
      { loc: '/about-us', priority: 0.8, changefreq: 'monthly' },
      { loc: '/appointment', priority: 0.9, changefreq: 'weekly' },
      { loc: '/menu-list', priority: 0.8, changefreq: 'monthly' },
      { loc: '/price-list', priority: 0.8, changefreq: 'monthly' },
      { loc: '/shop', priority: 0.8, changefreq: 'weekly' },
      { loc: '/blog', priority: 0.8, changefreq: 'weekly' },
      { loc: '/contact-us', priority: 0.7, changefreq: 'monthly' },
      { loc: '/faq', priority: 0.6, changefreq: 'monthly' },
      { loc: '/privacy-policy', priority: 0.3, changefreq: 'yearly' },
      { loc: '/terms-conditions', priority: 0.3, changefreq: 'yearly' },
    ],
  },

  plugins: ['~/plugins/axios.js'],

  tailwindcss: {
    exposeConfig: true,
    configPath: './tailwind.config.js',
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      title: 'Helena Spa Sri Lanka | Ayurvedic Spa & Wellness in Ella',
      meta: [
        {
          name: 'description',
          content:
            'Experience relaxation at Helena Spa, a leading Ayurvedic spa in Ella, Sri Lanka. Enjoy therapeutic massage in Ella, Shirodhara, facials, and herbal steam baths.',
        },
        // AdSense verification (kept intact)
        {
          name: 'google-adsense-account',
          content: 'ca-pub-5075378095924370',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/favicon.ico' },
        { rel: 'shortcut icon', href: '/favicon.ico' },
      ],
      script: [
        {
          src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5075378095924370',
          async: true,
          crossorigin: 'anonymous',
        },
      ],
    },
  },
});
