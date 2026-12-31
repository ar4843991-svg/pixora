import { useLocation } from 'react-router-dom'

function SEO({ title, description, noindex = false }) {
  const path = useLocation().pathname.replace(/\/+$/, '').toLowerCase() || '/'
  const canonicalUrl = 'https://pixorawebtools.netlify.app' + path
  if (noindex) return <><title>{title}</title><meta name="robots" content="noindex" /></>
  const app = path.startsWith('/tools/')
  const structuredData = app ? {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: title.split(' | ')[0],
    url: canonicalUrl,
    description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  } : { '@context': 'https://schema.org', '@type': path === '/tools' ? 'CollectionPage' : 'WebPage', name: title, url: canonicalUrl, description }

  return (
    <>
      {/* Basic SEO */}
      

      <title>{title}</title>

      <meta
        name="description"
        content={description}
      />

      <meta
        name="robots"
        content="index, follow"
      />

      <meta
        name="googlebot"
        content="index, follow"
      />

      {/* Canonical */}
      <link
        rel="canonical"
        href={canonicalUrl}
      />

      {/* Open Graph */}
      <meta
        property="og:locale"
        content="en_US"
      />

      <meta
        property="og:site_name"
        content="Pixora"
      />

      <meta
        property="og:title"
        content={title}
      />

      <meta
        property="og:description"
        content={description}
      />

      <meta
        property="og:type"
        content="website"
      />

      <meta
        property="og:url"
        content={canonicalUrl}
      />

      {/* Twitter */}
      <meta
        name="twitter:card"
        content="summary"
      />

      <meta
        name="twitter:title"
        content={title}
      />

      <meta
        name="twitter:description"
        content={description}
      />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </>
  )
}

export default SEO