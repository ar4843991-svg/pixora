import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiUploadCloud, FiCheckCircle } from 'react-icons/fi'
import SEO from '../../components/SEO'

function usePreview(file) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!file) { setUrl(''); return }
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return url
}

async function fit(image, limit) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { alpha: false })
  const encode = q => new Promise((resolve, reject) =>
    canvas.toBlob(blob => blob?.type === 'image/jpeg' ? resolve(blob) : reject(new Error('Encoding failed')), 'image/jpeg', q))
  let scale = Math.min(1, 4096 / Math.max(image.width, image.height))
  for (let step = 0; step < 32; step++) {
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    let low = 0.54, high = 0.96
    let best = await encode(low)
    if (best.size >= limit) {
      scale *= Math.max(0.25, Math.min(0.85, Math.sqrt(limit / best.size) * 0.93))
      continue
    }
    for (let i = 0; i < 7; i++) {
      const q = i === 0 ? high : (low + high) / 2
      const attempt = await encode(q)
      if (attempt.size < limit) {
        best = attempt
        low = q
        if (q === high) break
      } else high = q
    }
    return { file: best, width: canvas.width, height: canvas.height }
  }
  throw new Error('Limit too small')
}

function Preview({ label, url, info }) {
  return <figure className="min-w-0">
    <figcaption className="mb-2 font-semibold">{label}</figcaption>
    <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
      {url ? <img className="h-full w-full min-h-0 object-contain" src={url} alt={label} /> : <span className="text-sm text-stone-600">Waiting for result</span>}
    </div>
    {info && <p className="mt-2 text-sm tabular-nums">{info.width} × {info.height} px · {info.file.size.toLocaleString('en-US')} bytes</p>}
  </figure>
}

export default function KBReducer() {
  const [input, setInput] = useState(null)
  const [output, setOutput] = useState(null)
  const [target, setTarget] = useState('50')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const original = usePreview(input?.file)
  const result = usePreview(output?.file)
  const valid = /^\d+$/.test(target) && +target >= 5 && +target <= 20000
  function change(value) {
    setTarget(value)
    setOutput(null)
    setError('')
  }
  async function select(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setInput(null)
    setOutput(null)
    setError('')
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 25000000) {
      setError('Choose a JPG, PNG or WebP up to 25 MB.')
      return
    }
    setBusy(true)
    try {
      const image = await createImageBitmap(file)
      setInput({ file, width: image.width, height: image.height })
      image.close()
    } catch { setError('This image could not be opened. Try a different file.') }
    finally { setBusy(false) }
  }
  async function reduce() {
    setBusy(true)
    setError('')
    let image
    try {
      if (input.file.type === 'image/jpeg' && input.file.size < target * 1000) {
        setOutput(input)
      } else {
        image = await createImageBitmap(input.file)
        setOutput(await fit(image, target * 1000))
      }
    } catch { setError('Could not create the JPG. Try a smaller image or a higher limit.') }
    finally { image?.close(); setBusy(false) }
  }
  return <div className="mx-auto max-w-4xl px-4 py-12 text-[#1D4533]">
    <SEO title="Image KB Reducer – Compress to 20, 30, 50 or 100 KB | Pixora" description="Reduce JPG, PNG or WebP photos to a custom file size in KB. Compare dimensions and download a JPG under your limit, privately in your browser." />
    <header className="mb-7 text-center">
      <Link className="text-sm underline" to="/tools">All tools</Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Image KB Reducer</h1>
      <p className="mt-3">Pick a size limit for your photo. Download a JPG that fits.</p>
    </header>
    <section className="rounded-3xl border border-[#F9D2BA] bg-white p-5 shadow-sm sm:p-8">
      <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-[#799886] bg-[#f4f9f5] p-6 text-center focus-within:ring-2">
        <FiUploadCloud size={31} />
        <strong>{input ? 'Choose another image' : 'Choose an image or drop it here'}</strong>
        <span className="text-sm">JPG, PNG or WebP · Up to 25 MB · Stays on your device</span>
        <input className="absolute inset-0 h-full w-full cursor-pointer opacity-0" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={select}/>
      </label>
      <fieldset disabled={busy} className="mt-6">
        <legend className="font-semibold">Maximum file size</legend>
        <div className="my-3 flex flex-wrap gap-2">
          {[20,30,50,100,200].map(k => <button key={k} aria-pressed={+target === k} onClick={() => change(String(k))}
            className="cursor-pointer rounded-xl border border-[#abc4b6] px-4 py-2 font-medium aria-pressed:bg-[#1D4533] aria-pressed:text-white">{k} KB</button>)}
        </div>
        <label className="flex flex-wrap items-center gap-2">Custom limit
          <input type="number" inputMode="numeric" min="5" max="20000" value={target} onChange={e => change(e.target.value)} className="w-28 rounded-lg border border-stone-300 px-3 py-2"/> KB
        </label>
        {!valid && <p className="mt-2 text-red-800">Enter a whole number from 5 to 20,000 KB.</p>}
      </fieldset>
      <p className="my-4 text-sm text-stone-600">The image may shrink in pixels. Transparent areas turn white. Animated files become a still image.</p>
      {input && <div className="mb-5 grid gap-5 sm:grid-cols-2">
        <Preview label="Original" url={original} info={input}/>
        <Preview label="Output JPG" url={result} info={output}/>
      </div>}
      <div aria-live="polite">
        {error && <p className="mb-3 text-red-800">{error}</p>}
        {output && <p className="mb-3 flex items-center gap-2 font-semibold"><FiCheckCircle/>{input === output ? 'Original JPG already fits.' : 'Ready'} · {(output.file.size / 1000).toFixed(3)} KB</p>}
      </div>
      {output && result ? <a className="block rounded-xl bg-[#1D4533] p-4 text-center font-semibold text-white" href={result} download={'pixora-under-' + target + 'kb.jpg'}>Download JPG</a> :
        <button disabled={busy || !input || !valid} onClick={reduce} className="w-full cursor-pointer rounded-xl bg-[#1D4533] p-4 font-semibold text-white disabled:opacity-50">{busy ? 'Working…' : 'Reduce image'}</button>}
    </section>
    <article className="mx-auto mt-10 max-w-2xl space-y-3 leading-7">
      <h2 className="text-2xl font-bold">How to fit a photo under 50 KB</h2>
      <p>Choose your photo, select 50 KB and press Reduce image. Pixora checks the encoded JPG against 50,000 bytes. It adjusts quality first, then reduces pixel dimensions if needed. Compare the previews before downloading.</p>
      <h2 className="pt-4 text-xl font-bold">What if the form requires 600 × 600 pixels?</h2>
      <p>Check the output dimensions as well as the byte count. If the result is too small, start with a square crop and use the <Link className="underline" to="/tools/image-resizer">image resizer</Link> first. A very low KB limit can make fine details hard to read.</p>
      <h2 className="pt-4 text-xl font-bold">Why is my file smaller than the limit?</h2>
      <p>The target is a ceiling. Pixora leaves smaller JPGs unchanged and never adds padding. A PNG converted to JPG may grow while staying below the limit. To keep transparency, use the <Link className="underline" to="/tools/image-compressor">image compressor</Link> with PNG output instead.</p>
    </article>
  </div>
}
