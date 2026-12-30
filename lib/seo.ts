import { useEffect } from 'react'

export interface PageSeoOptions {
  title: string
  description: string
  canonicalPath?: string
  jsonLd?: Record<string, unknown> | null
}

const SITE_ORIGIN = 'https://barincairo.com'

export function usePageSeo({ title, description, canonicalPath, jsonLd }: PageSeoOptions): void {
  useEffect(() => {
    document.title = title

    const setMeta = (selector: string, attrName: string, attrValue: string, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attrName, attrValue)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)

    if (canonicalPath) {
      const url = `${SITE_ORIGIN}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      setMeta('meta[property="og:url"]', 'property', 'og:url', url)
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
      if (!link) {
        link = document.createElement('link')
        link.rel = 'canonical'
        document.head.appendChild(link)
      }
      link.href = url
    }

    const scriptId = 'barincairo-dynamic-jsonld'
    const existing = document.getElementById(scriptId)
    if (jsonLd) {
      const script = existing || document.createElement('script')
      script.id = scriptId
      script.setAttribute('type', 'application/ld+json')
      script.textContent = JSON.stringify(jsonLd)
      if (!existing) {
        document.head.appendChild(script)
      }
    } else if (existing) {
      existing.remove()
    }
  }, [title, description, canonicalPath, jsonLd])
}
