import type { FileAfterParseHook } from '@nuxt/content'
import { pathToFileURL } from 'node:url'
import { estimate } from 'lesetid'

function collectText(node: unknown): string {
  if (typeof node === 'string')
    return node
  if (!Array.isArray(node))
    return ''
  // Minimark element: [tag, props, ...children]; skip code blocks for reading time.
  const [tag, , ...children] = node
  if (tag === 'pre')
    return ''
  return children.map(collectText).join('')
}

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

  // Nitro dev runs in workerd, where IPX cannot read public files; production already resolves to none.
  image: {
    provider: 'none',
  },

  fonts: {
    families: [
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
        // Only needed when Takumi renders OG images, never loaded by the site itself.
        subsets: ['chinese-simplified'],
        global: false,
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
        remarkPlugins: {
          // Avoids loading the CJS node-emoji/emojilib chain; emojis are written as unicode directly.
          'remark-emoji': false,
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

  hooks: {
    'content:file:afterParse': function (ctx: FileAfterParseHook) {
      if (ctx.collection.name !== 'blog')
        return

      const body = ctx.content.body as { value?: unknown[] } | null | undefined
      const text = collectText(body?.value ?? [])
      const { minutes, time, words, chars, text: label } = estimate(text)
      const meta = (ctx.content.meta ?? {}) as Record<string, unknown>
      ctx.content.meta = {
        ...meta,
        estimation: {
          minutes,
          time,
          words,
          chars,
          text: label,
        },
      }
    },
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
    // @nuxt/nitro-server does not forward builder: 'vite' to createNitro, which breaks Nitro's Vite dev worker export detection for $DurableObject.
    builder: 'vite',
    // Vite's workerd module runner does not provide `import.meta.url`, which ipx (via nuxt-studio) needs.
    noExternals: [/^ipx$/, /\/ipx\//],
    buildPlugins: [
      {
        name: 'ipx-import-meta-url',
        apply: 'serve',
        transform(code, id) {
          if (!id.includes('/ipx/dist/'))
            return
          return code.replaceAll('import.meta.url', JSON.stringify(pathToFileURL(id).href))
        },
      },
    ],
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
        '@shikijs/*',
        'rehype-unwrap-images',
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
