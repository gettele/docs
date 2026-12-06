import { defineConfig, type Plugin } from 'vite'
import preact from '@preact/preset-vite'

const pages: Record<string, { title: string; description: string; url: string; icon?: string }> = {
  'android.html': {
    title: 'tele for android',
    description: 'telegram android with extra stuff added on top. same account, same chats, a few hundred more switches',
    url: 'https://gettele.app/android',
    icon: '/android/icon.png',
  },
  'brand.html': {
    title: 'tele brand',
    description: "tele's mark, colours, eyes and every logo file, ready to download",
    url: 'https://gettele.app/brand',
  },
}

function metaPages(): Plugin {
  return {
    name: 'meta-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('index.html is missing from the bundle')
      const html = String(index.source)
      for (const [fileName, page] of Object.entries(pages)) {
        let out = html
        const set = (pattern: RegExp, value: string) => {
          if (!pattern.test(out)) throw new Error(`${fileName}: ${pattern} not found in index.html`)
          out = out.replace(pattern, `$1${value}$2`)
        }
        set(/(<title>)[^<]*(<\/title>)/, page.title)
        set(/(<meta name="description" content=")[^"]*(")/, page.description)
        set(/(<meta property="og:title" content=")[^"]*(")/, page.title)
        set(/(<meta property="og:description" content=")[^"]*(")/, page.description)
        set(/(<meta property="og:url" content=")[^"]*(")/, page.url)
        if (page.icon) {
          const icons = /(\s*<link rel="(?:icon|apple-touch-icon)"[^>]*>)+/
          if (!icons.test(out)) throw new Error(`${fileName}: ${icons} not found in index.html`)
          out = out.replace(icons, `\n    <link rel="icon" href="${page.icon}" />\n    <link rel="apple-touch-icon" href="${page.icon}" />`)
        }
        this.emitFile({ type: 'asset', fileName, source: out })
      }
    },
  }
}

export default defineConfig({ plugins: [preact(), metaPages()] })
