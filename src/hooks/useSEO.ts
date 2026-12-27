import { useEffect } from 'react'

interface SEOOptions {
  title?: string | null
  description?: string | null
  ogImage?: string | null
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

export function useSEO({ title, description, ogImage }: SEOOptions) {
  useEffect(() => {
    if (title) {
      document.title = title
      setMetaTag('property', 'og:title', title)
    }
    if (description) {
      setMetaTag('name', 'description', description)
      setMetaTag('property', 'og:description', description)
    }
    if (ogImage) {
      setMetaTag('property', 'og:image', ogImage)
    }
  }, [title, description, ogImage])
}
