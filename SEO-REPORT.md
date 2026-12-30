# Pixora SEO review | 30 December 2026

## Findings from the supplied project

The sitemap lists 12 pages. Its routes match the app and robots.txt allows crawling. The home and tools pages already link to tools. The original Vercel catch-all returned the same empty React container and generic metadata for every path. Page-specific content depended on JavaScript. Home and Tools also shared a title. The PDF Merger route displayed an image compressor, including its file picker, text and metadata.

Search Console reported 11 discovered URLs awaiting crawling. The live inspection passed for Image Compressor alone. The daily quota message means the last manual request did not go through. These observations do not establish why Google deferred crawling.

## Changes in this copy

- The build renders the same React pages into HTML for each sitemap path and a separate noindex 404. React activates the existing HTML in the browser. The original animations and tool links remain. PDF to JPG and PDF to PNG load the installed PDF.js library on demand, use a matching worker bundled with the site and release the document after conversion.
- Vercel serves the generated HTML at the original extensionless URLs. The production host for canonical links is https://pixora-inzb.vercel.app. Update it in src/components/SEO.jsx along with robots.txt and sitemap.xml if moving domains.
- Each public page has its own title, description and canonical link. App structured data applies only to individual tools. The verification tag remains intact.
- The PDF Merger route now uses MergeDocuments.jsx and the existing pdf-lib dependency. The original PdfMerger.jsx remains untouched and unused. The new tool accepts up to 20 MB combined. Keep original documents, especially forms and signed PDFs.
- No dependency versions, original validation functions or credentials were edited. This review did not include a security audit.

## Preview before publishing

1. Extract this folder. Use its contents at the project root with package.json, preserving hidden files. Keep the original ZIP as a backup. Use a separate Git branch for a preview.
2. Use Node 24 and npm ci, then npm run build. Vercel settings in this copy select npm run build and the dist output directory. Running vite build alone skips static rendering. Keep node_modules, .render and dist out of Git.
3. In the preview open /tools, /tools/image-compressor and /tools/pdf-merger directly and refresh each. Check that View Page Source contains the correct heading, description and canonical URL. Check an unknown path returns HTTP 404. Verify your other file conversions before publishing.
4. After publishing, inspect production URLs in Search Console. Start with /tools and /tools/image-compressor. Check the live rendered page and request indexing once when quota allows. Track Last crawl and the Google-selected canonical in the indexed report. If crawling remains absent, check Crawl Stats host status and Vercel request logs for failed Googlebot requests. Indexing is not guaranteed.

## Local verification

Production build completed. All 12 generated public pages had unique titles, one H1, one description and one canonical link each. Local links and assets resolved in the build. Browser tests used local build files and simulated clean URLs. Two sample PDFs were reordered, combined and downloaded with page order verified. The browser also downloaded a compressed JPEG, a resized 320 × 200 image from a 640 × 400 source, PNG and WebP conversions and a single-page PDF. A two-page PDF produced two JPEGs and two PNGs in the respective ZIP downloads. Tests used small synthetic samples. Complex documents, all browsers, live Vercel routing and Google indexing remain unverified.

## V2 maintenance notes

New page navigation returns to the top. Keyboard users can skip to the main content. The production build checks generated headings, titles, descriptions, canonicals and internal page links. Add new public paths to public/sitemap.xml when adding routes. The former generic rewrite is no longer used.

[Google JavaScript SEO guide](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Vercel clean URLs](https://vercel.com/docs/project-configuration/vercel-json#cleanurls)
