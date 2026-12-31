import { useState } from 'react'
import { Link } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import { FiArrowLeft, FiCreditCard, FiDownload, FiShield, FiUploadCloud, FiTrash2 } from 'react-icons/fi'
import ToolPageSEO from '../../components/ToolPageSEO'

const PAGE = { width: 210, height: 297 }
const SLOTS = [{ label: 'Front side', top: 36 }, { label: 'Back side', top: 158 }]
const SLOT_WIDTH = 150
const SLOT_HEIGHT = 103
const ACCEPT = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
const maxBytes = 15 * 1024 * 1024

// The same geometry is used for the live preview and exported PDF.
function placement(image, index) {
  const scale = Math.min(SLOT_WIDTH / image.width, SLOT_HEIGHT / image.height)
  const width = image.width * scale
  const height = image.height * scale
  return { x: (PAGE.width - width) / 2, y: SLOTS[index].top + (SLOT_HEIGHT - height) / 2, width, height }
}

async function prepareImage(file) {
  if (!file.size || file.size > maxBytes) throw Error('Choose a non-empty image up to 15 MB.')
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('Choose a JPG, PNG or WebP image.')
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 3500 / Math.max(bitmap.width, bitmap.height))
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    // Re-encoding strips source metadata; the image data stays in this tab.
    return { data: canvas.toDataURL('image/jpeg', 0.96), width: canvas.width, height: canvas.height }
  } catch {
    throw Error('Could not read this image. Try a different JPG, PNG or WebP file.')
  } finally { bitmap?.close() }
}

const percent = (value, total) => 100 * value / total + '%'

export default function IdCardToPdf() {
  const [images, setImages] = useState([null, null])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const ready = images.every(Boolean)

  function clear(index) {
    setImages(current => current.map((image, i) => i === index ? null : image))
    setError('')
    setSuccess(false)
  }
  async function selectFile(file, index) {
    if (!file || busy) return
    setBusy(true)
    clear(index)
    try {
      const image = await prepareImage(file)
      setImages(current => current.map((old, i) => i === index ? image : old))
    } catch (err) {
      setError(SLOTS[index].label + ': ' + err.message)
    } finally { setBusy(false) }
  }

  function download() {
    if (!ready || busy) return
    setError('')
    setSuccess(false)
    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [PAGE.width, PAGE.height], compress: true })
      images.forEach((image, index) => {
        const { x, y, width, height } = placement(image, index)
        pdf.addImage(image.data, 'JPEG', x, y, width, height)
      })
      pdf.save('pixora-id-card.pdf')
      setSuccess(true)
    } catch {
      setError('Could not create the PDF. Try again with smaller images.')
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 text-[#1D4533] sm:py-16">
      <ToolPageSEO title="CNIC Front and Back on One Page PDF – ID Card to PDF" description="Convert CNIC or ID card front and back images to one A4 PDF online for free. Preview both sides, then download privately without uploading your images." />
      <Link to="/tools" className="inline-flex items-center gap-2 text-sm font-medium hover:underline"><FiArrowLeft size={16}/> Back to all tools</Link>
      <header className="mb-8 mt-7 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F9D2BA]"><FiCreditCard size={27}/></div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">ID Card to PDF Converter</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">Convert your CNIC or ID card front and back to one A4 PDF page. Preview your document and download it for free.</p>
      </header>

      <div className="rounded-2xl border border-[#F9D2BA] bg-white p-4 shadow-sm sm:p-8">
        <div className="grid min-w-0 gap-8 md:grid-cols-2">
          <fieldset disabled={busy} className="min-w-0 space-y-4">
            <legend className="mb-4 text-lg font-semibold">1. Choose both sides</legend>
            {SLOTS.map(({ label }, index) => (
              <div key={label} className="min-w-0">
                <h2 className="mb-2 text-sm font-semibold">{label}</h2>
                <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); selectFile(e.dataTransfer.files[0], index) }}
                  className="rounded-xl border-2 border-dashed border-[#1D4533]/30 bg-[#F7EAE0]/50 p-4 text-center">
                  {images[index] ? <img src={images[index].data} alt={label + ' image'} className="mx-auto mb-3 h-28 max-w-full rounded object-contain"/> : <FiUploadCloud className="mx-auto mb-2" size={26}/>}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4533] px-4 py-2.5 text-sm font-semibold text-white focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#1D4533]">
                    {images[index] ? 'Replace ' : 'Choose '}{label.toLowerCase()}
                    <input aria-label={'Choose ' + label.toLowerCase()} className="sr-only" type="file" accept={ACCEPT} onChange={e => { const file = e.target.files[0]; e.target.value = ''; selectFile(file, index) }}/>
                  </label>
                  {images[index] && <button type="button" onClick={() => clear(index)} aria-label={'Remove ' + label.toLowerCase()} className="ml-2 inline-flex rounded-lg p-2.5 align-middle text-gray-600 hover:bg-red-50 hover:text-red-700"><FiTrash2 size={18}/></button>}
                  <p className="mt-2 text-xs text-gray-600">JPG, PNG or WebP · Up to 15 MB each</p>
                </div>
              </div>
            ))}
            {busy && <p role="status" className="text-sm">Reading image…</p>}
            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <div className="flex items-start gap-2 rounded-xl bg-[#F7EAE0] p-3 text-sm leading-6"><FiShield className="mt-1 shrink-0" size={18}/><p>Your images are processed in this browser, not uploaded or stored by this tool.</p></div>
          </fieldset>

          <div className="min-w-0">
            <h2 className="mb-3 text-lg font-semibold">2. A4 page preview</h2>
            <div className="rounded-xl bg-stone-100 p-3 sm:p-4">
              <div aria-label="A4 PDF layout preview" className="relative mx-auto aspect-[210/297] w-full max-w-[320px] overflow-hidden bg-white shadow-sm ring-1 ring-stone-200">
                {SLOTS.map(({label, top}, index) => {
                  const image = images[index]
                  if (!image) return <div key={label} className="absolute flex items-center justify-center rounded border border-dashed border-stone-300 text-xs text-stone-500" style={{left: percent((PAGE.width - SLOT_WIDTH)/2, PAGE.width), top: percent(top, PAGE.height), width: percent(SLOT_WIDTH, PAGE.width), height: percent(SLOT_HEIGHT, PAGE.height)}}>{label}</div>
                  const { x, y, width, height } = placement(image, index)
                  return <img key={label} alt={label + ' on A4 preview'} src={image.data} className="absolute object-contain" style={{left: percent(x, PAGE.width), top: percent(y, PAGE.height), width: percent(width, PAGE.width), height: percent(height, PAGE.height)}}/>
                })}
              </div>
              <p className="mt-3 text-center text-xs text-gray-600">A4 portrait · One page · Front above back</p>
            </div>
            <button type="button" disabled={!ready || busy} onClick={download} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4533] px-4 py-3 font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"><FiDownload size={19}/> Download PDF</button>
            {success && <p role="status" className="mt-3 text-sm font-medium">PDF created. Check your downloads.</p>}
            <button type="button" disabled={busy || !images.some(Boolean)} onClick={() => { setImages([null, null]); setError(''); setSuccess(false) }} className="mt-2 w-full rounded-lg p-2 text-sm font-medium underline disabled:opacity-40">Clear both images</button>
          </div>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-[#F9D2BA] bg-white p-5 sm:p-8">
        <h2 className="text-xl font-bold">How to put CNIC front and back on one page PDF</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-gray-600">
          <li>Choose a clear photo or scan of the front of your ID card.</li>
          <li>Choose the back image. Both sides are automatically centered without stretching or cropping.</li>
          <li>Review the A4 layout and download your single-page PDF.</li>
        </ol>
        <h2 className="mt-7 text-xl font-bold">Frequently asked questions</h2>
        <div className="mt-4 space-y-4 text-sm leading-6 text-gray-600">
          <div><h3 className="font-semibold text-[#1D4533]">Can I convert a Pakistani CNIC to PDF?</h3><p>Yes. Use photos or scans of both sides of your own CNIC or another ID you have permission to process. Check your destination’s document requirements before submitting.</p></div>
          <div><h3 className="font-semibold text-[#1D4533]">Will both sides fit on one A4 page?</h3><p>Yes. The converter places the front above the back on one portrait page, preserving each image’s proportions. The images are sized for readability, not calibrated to the physical card size.</p></div>
          <div><h3 className="font-semibold text-[#1D4533]">Are my ID card photos uploaded?</h3><p>No. Conversion runs locally in your browser. Clear the images or leave this page when finished, and keep the downloaded PDF somewhere secure.</p></div>
          <p>Need to convert other images? Try <Link className="font-semibold text-[#1D4533] underline" to="/tools/jpg-to-pdf">JPG to PDF</Link> or <Link className="font-semibold text-[#1D4533] underline" to="/tools/pdf-merger">PDF Merger</Link>.</p>
        </div>
      </section>
    </section>
  )
}
