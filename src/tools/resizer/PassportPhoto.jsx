import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import { FiArrowLeft, FiUser, FiUploadCloud, FiShield, FiDownload, FiTrash2 } from 'react-icons/fi'
import ToolPageSEO from '../../components/ToolPageSEO'

const presets = [
  { label: '35 × 45 mm', width: 35, height: 45 },
  { label: '2 × 2 inches', width: 50.8, height: 50.8 },
  { label: '30 × 40 mm', width: 30, height: 40 },
]
const dpi = 300
const px = mm => Math.round(mm * dpi / 25.4)
const field = 'mt-1 w-full rounded-lg border border-stone-300 bg-white p-2.5 text-base'
const button = 'flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4533] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40'

async function readPhoto(file) {
  if (!file.size || file.size > 15 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw Error('Choose a JPG, PNG or WebP image up to 15 MB.')
  const bitmap = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 4000 / Math.max(bitmap.width, bitmap.height))
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally { bitmap.close() }
}

function cropPhoto(source, w, h, zoom, x, y) {
  const aspect = w / h
  const cropW = Math.min(source.width, source.height * aspect) / zoom
  const cropH = cropW / aspect
  const sx = (source.width - cropW) * x / 100
  const sy = (source.height - cropH) * y / 100
  const out = document.createElement('canvas')
  out.width = w
  out.height = h
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, w, h)
  return out.toDataURL('image/jpeg', 0.96)
}

// Set JPEG JFIF density so physical-size-aware apps can read 300 DPI.
function jpegBlob(url) {
  const data = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))
  const jfif = new Uint8Array([255,224,0,16,74,70,73,70,0,1,1,1,1,44,1,44,0,0])
  if (data[2] === 255 && data[3] === 224 && String.fromCharCode(...data.slice(6,11)) === 'JFIF\0') {
    data.set([1,1,44,1,44],13)
    return new Blob([data], {type:'image/jpeg'})
  }
  return new Blob([data.slice(0,2), jfif, data.slice(2)], {type:'image/jpeg'})
}

export default function PassportPhoto() {
  const [source, setSource] = useState(null)
  const [preset, setPreset] = useState('0')
  const [width, setWidth] = useState('35')
  const [height, setHeight] = useState('45')
  const [zoom, setZoom] = useState(1)
  const [x, setX] = useState(50)
  const [y, setY] = useState(50)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const valid = width !== '' && height !== '' && [Number(width),Number(height)].every(n => Number.isFinite(n) && n >= 15 && n <= 100)
  const w = valid ? px(+width) : 0
  const h = valid ? px(+height) : 0
  const photo = useMemo(() => source && valid ? cropPhoto(source,w,h,zoom,x,y) : '', [source,valid,w,h,zoom,x,y])
  const cols = valid ? Math.floor(194/(+width+4)) : 0
  const rows = valid ? Math.floor(281/(+height+4)) : 0

  function choose(value) {
    setPreset(value)
    if (value !== 'custom') {
      setWidth(String(presets[+value].width))
      setHeight(String(presets[+value].height))
    }
  }
  async function open(file) {
    if (!file || busy) return
    setSource(null);setError('');setBusy(true)
    try { setSource(await readPhoto(file));setZoom(1);setX(50);setY(50) }
    catch { setError('Unable to open this photo. Choose a valid JPG, PNG or WebP image up to 15 MB.') }
    finally { setBusy(false) }
  }
  function downloadJpg() {
    if (!photo) return
    const url = URL.createObjectURL(jpegBlob(photo))
    const a = document.createElement('a')
    a.href=url;a.download='pixora-passport-photo.jpg';a.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  function downloadPdf() {
    if (!photo) return
    setError('')
    try {
      const pdf = new jsPDF({orientation:'portrait',unit:'mm',format:'a4',compress:true})
      const pw=+width, ph=+height
      const left=(210-(cols*pw+(cols-1)*4))/2
      const top=(297-(rows*ph+(rows-1)*4))/2
      for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) pdf.addImage(photo,'JPEG',left+c*(pw+4),top+r*(ph+4),pw,ph,'passport')
      pdf.save('pixora-passport-photo-a4.pdf')
    } catch {setError('Could not create print sheet. Try again.')}
  }
  return <section className="mx-auto max-w-5xl px-4 py-12 text-[#1D4533] sm:py-16">
    <ToolPageSEO title="Passport Size Photo Maker Online – 35 × 45 mm & 2 × 2" description="Crop and resize your portrait to 35 × 45 mm, 2 × 2 inches or custom passport photo dimensions. Download a 300 DPI JPG or printable A4 PDF privately."/>
    <Link to="/tools" className="inline-flex items-center gap-2 text-sm font-medium hover:underline"><FiArrowLeft size={16}/> Back to all tools</Link>
    <header className="mb-8 mt-7 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F9D2BA]"><FiUser size={27}/></div>
      <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Passport Size Photo Maker</h1>
      <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">Crop your photo to the required dimensions and download a JPG or a printable A4 photo sheet.</p>
    </header>
    <div className="grid gap-8 rounded-2xl border border-[#F9D2BA] bg-white p-4 shadow-sm sm:p-8 md:grid-cols-2">
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        <legend className="mb-3 text-lg font-semibold">1. Select photo and size</legend>
        <div className="rounded-xl border-2 border-dashed border-[#1D4533]/30 bg-[#F7EAE0]/50 p-5 text-center" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();open(e.dataTransfer.files[0])}}>
          <FiUploadCloud className="mx-auto mb-3" size={26}/>
          <label className="inline-flex cursor-pointer rounded-lg bg-[#1D4533] px-5 py-2.5 text-sm font-semibold text-white focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#1D4533]">{source?'Replace photo':'Choose photo'}<input aria-label="Choose photo" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files[0];e.target.value='';open(file)}}/></label>
          {source&&<button aria-label="Remove photo" type="button" className="ml-2 inline-flex rounded-lg p-2.5 align-middle hover:bg-red-50" onClick={()=>{setSource(null);setError('')}}><FiTrash2 size={18}/></button>}
          <p className="mt-2 text-xs text-gray-600">JPG, PNG or WebP · Up to 15 MB</p>
        </div>
        <label className="block text-sm font-semibold">Photo size<select className={field} value={preset} onChange={e=>choose(e.target.value)}>{presets.map(({label},i)=><option key={label} value={i}>{label}</option>)}<option value="custom">Custom dimensions</option></select></label>
        {preset==='custom'&&<div className="grid grid-cols-2 gap-3">
          <label className="min-w-0 text-sm font-semibold">Width (mm)<input type="number" min="15" max="100" step="0.1" className={field} value={width} onChange={e=>setWidth(e.target.value)}/></label>
          <label className="min-w-0 text-sm font-semibold">Height (mm)<input type="number" min="15" max="100" step="0.1" className={field} value={height} onChange={e=>setHeight(e.target.value)}/></label>
        </div>}
        {valid?<p className="text-sm text-gray-600">{w} × {h} pixels at 300 DPI</p>:<p role="alert" className="text-sm text-red-700">Enter dimensions from 15 to 100 mm.</p>}
        {source&&<div className="space-y-3 rounded-xl border border-stone-200 p-4">
          <h2 className="font-semibold">Adjust crop</h2>
          {[['Zoom',zoom,setZoom,1,3,0.05],['Horizontal position',x,setX,0,100,1],['Vertical position',y,setY,0,100,1]].map(([name,value,set,min,max,step])=><label key={name} className="block text-sm">{name}<input type="range" min={min} max={max} step={step} value={value} onChange={e=>set(+e.target.value)} className="mt-2 block w-full accent-[#1D4533]"/></label>)}
          <button type="button" onClick={()=>{setZoom(1);setX(50);setY(50)}} className="text-sm font-semibold underline">Reset crop</button>
        </div>}
        {busy&&<p role="status" className="text-sm">Reading image…</p>}
        {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="flex items-start gap-2 rounded-xl bg-[#F7EAE0] p-3 text-sm leading-6"><FiShield size={18} className="mt-1 shrink-0"/>Your photo stays in your browser during processing.</div>
      </fieldset>
      <div className="min-w-0">
        <h2 className="mb-3 text-lg font-semibold">2. Preview and download</h2>
        <div className="flex min-h-64 items-center justify-center rounded-xl bg-stone-100 p-4">
          {photo?<img className="max-h-72 max-w-full object-contain shadow-sm" src={photo} alt="Cropped photo preview"/>:<div className="flex flex-col items-center gap-3 text-sm text-gray-500"><FiUser size={40}/> Select a photo to preview</div>}
        </div>
        <div className="mt-4 space-y-3">
          <button type="button" className={button} disabled={!photo||busy} onClick={downloadJpg}><FiDownload size={18}/> Download JPG</button>
          <button type="button" className={button} disabled={!photo||busy} onClick={downloadPdf}><FiDownload size={18}/> Download A4 photo sheet PDF</button>
          {valid&&<p className="text-center text-xs text-gray-600">{cols*rows} photos per A4 sheet · Print at actual size (100%)</p>}
        </div>
      </div>
    </div>
    <section className="mt-8 rounded-2xl border border-[#F9D2BA] bg-white p-5 sm:p-8">
      <h2 className="text-xl font-bold">How to make a passport size photo online</h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-gray-600"><li>Choose a clear portrait with the background required for your application.</li><li>Select dimensions or enter the exact size in millimeters.</li><li>Adjust the zoom and position to frame your face, then download the JPG or A4 sheet.</li></ol>
      <h2 className="mt-7 text-xl font-bold">Frequently asked questions</h2>
      <div className="mt-4 space-y-4 text-sm leading-6 text-gray-600">
        <div><h3 className="font-semibold text-[#1D4533]">Which passport photo size should I choose?</h3><p>Requirements vary by country, document and application. Choose the dimensions specified by the issuing authority. The presets are common dimensions, not a guarantee of acceptance.</p></div>
        <div><h3 className="font-semibold text-[#1D4533]">Can I print multiple photos on A4?</h3><p>Yes. Download the A4 PDF and print at actual size (100%) without fit-to-page scaling.</p></div>
        <div><h3 className="font-semibold text-[#1D4533]">Does the tool replace the background or verify my photo?</h3><p>No. This tool crops and sizes the image you provide; it does not change the background or check official biometric requirements.</p></div>
        <p>Need a smaller JPG for an online form? Try the <Link to="/tools/image-kb-reducer" className="font-semibold text-[#1D4533] underline">Image KB Reducer</Link>.</p>
      </div>
    </section>
  </section>
}
