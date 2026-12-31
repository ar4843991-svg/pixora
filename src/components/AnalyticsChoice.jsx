import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const id = 'G-MKD2PB4X2P'
const key = 'pixora:analytics:v1'
const production = 'https://pixorawebtools.netlify.app'

function enable() {
  if (document.getElementById('pixora-ga')) return
  window['ga-disable-' + id] = false
  window.dataLayer = window.dataLayer || []
  function gtag() { window.dataLayer.push(arguments) }
  window.gtag = gtag
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  })
  gtag('js', new Date())
  // GA4 Enhanced Measurement handles React Router history changes.
  gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: location.hostname,
  })
  const script = document.createElement('script')
  script.id = 'pixora-ga'
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  document.head.appendChild(script)
}

function disable() {
  window['ga-disable-' + id] = true
  window.gtag?.('consent', 'update', { analytics_storage: 'denied' })
  for (const name of ['_ga', '_ga_' + id.slice(2)]) {
    for (const scope of ['', '; Domain=' + location.hostname]) {
      document.cookie = name + '=; Max-Age=0; Path=/' + scope
    }
  }
}

export default function AnalyticsChoice() {
  const [choice, setChoice] = useState('hidden')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (location.origin !== production) return
    function sync() {
      let saved
      try { saved = localStorage.getItem(key) } catch { /* No stored consent */ }
      setChoice(saved === 'yes' ? 'yes' : 'no')
      setOpen(saved !== 'yes' && saved !== 'no')
      if (saved === 'yes') enable()
      else if (document.getElementById('pixora-ga')) disable()
    }
    sync()
    function changed(e) { if (!e.key || e.key === key) sync() }
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  }, [])

  function choose(value) {
    try { localStorage.setItem(key, value) } catch { /* This visit only */ }
    if (value === 'yes') enable()
    else disable()
    setChoice(value)
    setOpen(false)
  }

  if (choice === 'hidden') return null
  return <>
    <div className="bg-[#5E3122] pb-5 text-center text-white">
      <button type="button" className="p-2 text-sm underline" onClick={() => setOpen(true)}>Analytics settings</button>
    </div>
    {open && <aside aria-label="Analytics preferences" className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-h-[55vh] max-w-xl overflow-auto rounded-2xl border border-[#F9D2BA] bg-white p-5 text-[#1D4533] shadow-xl">
      <strong>Allow analytics cookies?</strong>
      <p className="my-3 text-sm leading-6">Google Analytics helps us see which pages people visit and how they use Pixora. All tools work either way. <Link className="underline" to="/privacy">Privacy policy</Link></p>
      <div className="flex gap-3">
        {['no', 'yes'].map(value => <button type="button" key={value} className="flex-1 rounded-lg border border-[#1D4533] p-2 font-semibold hover:bg-[#F7EAE0]" onClick={() => choose(value)}>{value === 'yes' ? 'Allow' : 'Decline'}</button>)}
      </div>
    </aside>}
  </>
}
