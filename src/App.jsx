import { Contact, Terms, Guides, GuideArticle, ToolTip } from './pages/Resources'
import AnalyticsChoice from './components/AnalyticsChoice'
import { lazy, useEffect } from 'react'
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'


import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/Home'
import Tools from './pages/Tools'
import About from './pages/About'
import Privacy from './pages/Privacy'
import NotFound from './pages/NotFound'

// Lazy-loaded tools
const PdfCompressor = lazy(() => import('./tools/pdf/PdfCompressor'))
const PassportPhoto = lazy(() => import('./tools/resizer/PassportPhoto'))
const IdCardToPdf = lazy(() => import('./tools/pdf/IdCardToPdf'))
const SignatureResizer = lazy(() => import('./tools/resizer/SignatureResizer'))
const KBReducer = lazy(() => import('./tools/compressor/KBReducer'))
const ImageCompressor = lazy(
  () => import('./tools/compressor/ImageCompressor')
)

const ImageResizer = lazy(
  () => import('./tools/resizer/ImageResizer')
)

const JpgToPng = lazy(
  () => import('./tools/converter/JpgToPng')
)

const WebpConverter = lazy(
  () => import('./tools/converter/WebpConverter')
)

const JpgToPdf = lazy(
  () => import('./tools/pdf/JpgToPdf')
)

const PdfToJpg = lazy(
  () => import('./tools/pdf/PdfToJpg')
)

const PdfToPng = lazy(
  () => import('./tools/pdf/PdfToPng')
)

const PdfMerger = lazy(
  () => import('./tools/pdf/MergeDocuments')
)

function App() {
  const { pathname, hash } = useLocation()
  const navigation = useNavigationType()
  useEffect(() => {
    if (navigation === 'PUSH' && !hash) {
      window.scrollTo(0, 0)
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
  }, [pathname, hash, navigation])

  return (
      <div className="min-h-screen bg-[#F7EAE0]">
        <a className="sr-only focus:not-sr-only focus:block focus:p-3" href="#main-content">Skip to content</a>
        <Navbar />

        <main id="main-content" tabIndex={-1}>
            <Routes>
              {/* Main Pages */}
              <Route path="/" element={<Home />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/about" element={<About />} />
              <Route path="/privacy" element={<Privacy />} />

              <Route path="/contact" element={<Contact />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/guides" element={<Guides />} />
              <Route path="/guides/:slug" element={<GuideArticle />} />

              {/* Image Tools */}
              <Route path="/tools/passport-photo-maker" element={<PassportPhoto />} />
              <Route path="/tools/signature-resizer" element={<SignatureResizer />} />
              <Route path="/tools/image-kb-reducer" element={<KBReducer />} />
              <Route
                path="/tools/image-compressor"
                element={<ImageCompressor />}
              />

              <Route
                path="/tools/image-resizer"
                element={<ImageResizer />}
              />

              <Route
                path="/tools/jpg-to-png"
                element={<JpgToPng />}
              />

              <Route
                path="/tools/webp-converter"
                element={<WebpConverter />}
              />

              {/* PDF Tools */}
              <Route path="/tools/pdf-compressor" element={<PdfCompressor />} />
              <Route path="/tools/id-card-to-pdf" element={<IdCardToPdf />} />
              <Route
                path="/tools/jpg-to-pdf"
                element={<JpgToPdf />}
              />

              <Route
                path="/tools/pdf-to-jpg"
                element={<PdfToJpg />}
              />

              <Route
                path="/tools/pdf-to-png"
                element={<PdfToPng />}
              />

              <Route
                path="/tools/pdf-merger"
                element={<PdfMerger />}
              />

              {/* 404 - Keep Last */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <ToolTip path={pathname}/>
        </main>

        <Footer />
        <AnalyticsChoice />
      </div>
  )
}

export default App