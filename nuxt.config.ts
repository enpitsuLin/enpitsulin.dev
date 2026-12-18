export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@unocss/nuxt',
    '@nuxtjs/color-mode',
    '@vueuse/nuxt',
    '@nuxt/content',
    '@nuxt/fonts',
    'nuxt-og-image',
    'nuxt-studio',
  ],

  devtools: { enabled: true },

  routeRules: {
    '/blog': { prerender: true },
    '/blog/**': { prerender: true },
    '/feed.xml': { prerender: true },
    '/sparks': { prerender: false },
    '/api/sparks': { prerender: false },
  },

  site: { url: 'https://enpitsulin.dev' },

  appConfig: {
    author: 'enpitsulin',
    siteUrl: 'https://enpitsulin.dev',
    title: 'Promise { <pending> }',
    description: 'What are you looking for?',
    defaultOgImage: 'https://enpitsulin.dev/placeholder-social.png',
  },

  ogImage: {
    zeroRuntime: true,
  },

  fonts: {
    // Resolve site-wide faces before Vite builds so client asset IDs cannot leak into SSR CSS.
    providers: {
      cdn: '~~/providers/cdn',
    },
    families: [
      {
        name: 'HarmonyOS Sans SC',
        provider: 'cdn',
        global: true,
        weights: [400, 500, 700],
        styles: ['normal'],
        // The upstream Chinese fonts are full files, so load them only when used.
        preload: false,
      },
      {
        name: 'Inter',
        provider: 'google',
        weights: ['400 700'],
        styles: ['normal'],
        global: true,
      },
      {
        name: 'MonaspiceArNerdFont',
        provider: 'local',
        global: true,
        weights: [500],
        styles: ['normal'],
        preload: false,
      },
      {
        name: 'Noto Sans SC',
        provider: 'fontsource',
        weights: [400, 600],
        styles: ['normal'],
        // Use complete Chinese faces so Takumi can render every title character.
        subsets: ['chinese-simplified'],
        global: true,
        preload: false,
      },
    ],
  },

  studio: {
    repository: {
      provider: 'github', // 'github' or 'gitlab'
      owner: 'enpitsuLin',
      repo: 'enpitsulin.dev',
      branch: 'main',
    },
    i18n: {
      defaultLocale: 'zh',
    },
  },

  mdc: {
    highlight: {
      shikiEngine: 'javascript',
    },
    components: {
      map: {
        details: 'prose-details',
        summary: 'prose-summary',
      },
    },
  },

  content: {
    build: {
      markdown: {
        rehypePlugins: {
          'rehype-unwrap-images': {},
        },
        toc: {
          depth: 3,
          searchDepth: 3,
        },
        highlight: {
          theme: {
            default: 'github-light',
            dark: 'github-dark',
          },
          langs: [
            'js',
            'jsx',
            'json',
            'jsonc',
            'ts',
            'tsx',
            'vue',
            'css',
            'html',
            'bash',
            'powershell',
            'bat',
            'ini',
            'md',
            'mdc',
            'yaml',
            'toml',
            'rust',
            'sql',
          ],
        },
      },
    },
  },

  components: {
    dirs: [
      {
        path: '~/components/modules',
      },
      {
        path: '~/components',
        ignore: ['ui/masonry/*.ts'],
      },
    ],
  },

  experimental: {
    typedPages: true,
    viewTransition: true,
    inlineRouteRules: true,
    payloadExtraction: false,
  },

  runtimeConfig: {
    ech0BaseUrl: 'https://ech0.enpitsulin.dev',
    ech0Tag: '想法',
    ech0Token: '',
    public: {

    },
  },

  compatibilityDate: '2026-04-03',

  nitro: {
    preset: 'cloudflare-module',
    typescript: {
      tsConfig: {
        compilerOptions: {
          types: ['@cloudflare/workers-types'],
        },
      },
    },
    cloudflare: {
      nodeCompat: true,
      deployConfig: true,
      wrangler: {
        // configurate durable here to avoid dev warning
        durable_objects: {
          bindings: [
            {
              name: '$DurableObject',
              class_name: '$DurableObject',
            },
          ],
        },
        migrations: [
          {
            tag: 'v1',
            new_classes: [
              '$DurableObject',
            ],
          },
        ],
      },
    },

    experimental: {
      websocket: true,
    },
    prerender: {
      crawlLinks: true,
      routes: ['/', '/feed.xml'],
    },
    // minify: false,
  },

  vite: {
    optimizeDeps: {
      include: [
        '@ark-ui/vue/*',
        '@ark-ui/vue',
        'motion-v',
      ],
    },
  },

  eslint: {
    config: {
      standalone: false,
    },
  },

  typescript: {
    tsConfig: {
      compilerOptions: {
        types: ['@cloudflare/workers-types'],
      },
      include: ['./types/shared-app.config.d.ts'],
    },
    serverTsConfig: {
      include: ['./content/types.d.ts'],
    },
  },
})
