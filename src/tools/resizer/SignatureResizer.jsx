import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiEdit3, FiDownload, FiUploadCloud } from 'react-icons/fi'
import SEO from '../../components/SEO'

const presets = [[140,60],[300,80],[300,100],[600,200]]
const field = 'mt-1 block w-full rounded-xl border border-stone-300 bg-white p-3 text-base'

// Detect ink on light paper. A little extra space protects faint stroke edges.
function findInk(ctx, w, h) {
  const pixels = ctx.getImageData(0,0,w,h).data
  let left=w, top=h, right=-1, bottom=-1
  for (let i=0; i<pixels.length; i+=4) {
    if (Math.min(pixels[i],pixels[i+1],pixels[i+2]) >= 205) continue
    const x=(i/4)%w, y=Math.floor(i/4/w)
    left=Math.min(x,left)
    right=Math.max(x,right)
    top=Math.min(y,top)
    bottom=Math.max(y,bottom)
  }
  if (right < 0) return null
  left=Math.max(0,left-3)
  top=Math.max(0,top-3)
  return [left,top,Math.min(w,right+4)-left,Math.min(h,bottom+4)-top]
}

async function prepare(file) {
  const bitmap=await createImageBitmap(file)
  try {
    const paper=document.createElement('canvas')
    const scale=Math.min(1,3200/Math.max(bitmap.width,bitmap.height))
    const w=paper.width=Math.max(1,Math.round(bitmap.width*scale))
    const h=paper.height=Math.max(1,Math.round(bitmap.height*scale))
    const ctx=paper.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,w,h)
    ctx.drawImage(bitmap,0,0,w,h)
    return {paper, ink:findInk(ctx,w,h), preview:paper.toDataURL('image/jpeg',0.85)}
  } finally { bitmap.close() }
}

async function renderJpg(source, trim, w, h, padding, limit) {
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,w,h)
  const {paper,ink}=source
  const rect=trim && ink ? ink : [0,0,paper.width,paper.height]
  const scale=Math.min(w/rect[2],h/rect[3])*(1-padding/50)
  const width=rect[2]*scale, height=rect[3]*scale
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(paper,...rect,(w-width)/2,(h-height)/2,width,height)
  let lo=0.15, hi=0.98, best
  for (let i=0;i<9;i++) {
    const quality=i===0 ? hi : i===1 ? lo : (hi+lo)/2
    const file=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality))
    if (!file || file.type!=='image/jpeg') throw Error('Encoding failed')
    if (file.size < limit*1000) {
      best=file
      if (i===0) break
      lo=quality
    } else {
      if (i===1) break
      hi=quality
    }
  }
  if (!best) return null
  const url=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=reject
    reader.readAsDataURL(best)
  })
  return {url,bytes:best.size}
}

export default function SignatureResizer() {
  const [source,setSource]=useState(null)
  const [result,setResult]=useState(null)
  const [width,setWidth]=useState('140')
  const [height,setHeight]=useState('60')
  const [limit,setLimit]=useState('20')
  const [trim,setTrim]=useState(true)
  const [padding,setPadding]=useState(4)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const valid=[width,height,limit].every((v,i)=>/^\d+$/.test(v) && +v>=(i===2?1:16) && +v<=(i===2?1000:2000))
  function reset() { setResult(null); setError('') }
  async function open(event) {
    const file=event.target.files[0]
    event.target.value=''
    if (!file) return
    reset()
    setSource(null)
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>15000000) {
      setError('Choose a JPG, PNG or WebP up to 15 MB.')
      return
    }
    setBusy(true)
    try { setSource(await prepare(file)) }
    catch { setError('Could not read this image. Try a smaller photo or a different file.') }
    finally { setBusy(false) }
  }
  async function resize() {
    reset()
    setBusy(true)
    try {
      const output=await renderJpg(source,trim,+width,+height,padding,+limit)
      if (output) setResult(output)
      else setError('This JPG cannot fit the limit at those dimensions. Increase the KB limit or choose fewer pixels.')
    } catch { setError('Could not create the JPG. Try a smaller image.') }
    finally { setBusy(false) }
  }
  return <div className="mx-auto max-w-4xl px-4 py-12 text-[#1D4533]">
    <SEO title="Signature Resizer – 140 × 60 px Under 20 KB | Pixora" description="Resize a signature to 140 × 60 pixels or custom dimensions. Trim white margins, keep the original proportions and download a JPG under your KB limit."/>
    <header className="mb-7 text-center">
      <Link className="text-sm underline" to="/tools">All tools</Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Signature Resizer</h1>
      <p className="mt-3">Fit your signature to an application form without stretching the strokes.</p>
    </header>
    <section className="rounded-3xl border border-[#F9D2BA] bg-white p-5 shadow-sm sm:p-8">
      <fieldset disabled={busy} className="grid min-w-0 gap-7 md:grid-cols-2">
        <div className="min-w-0">
          <label className="relative flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#799886] bg-[#f4f9f5] p-4 text-center focus-within:ring-2">
            {source ? <img className="max-h-40 object-contain" alt="Original signature" src={source.preview}/> : <FiUploadCloud size={32}/>}
            <strong>{source?'Choose another image':'Choose a signature image'}</strong>
            <span className="text-sm">JPG, PNG or WebP · Up to 15 MB</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={open}/>
          </label>
          <p className="mt-3 text-sm">Your image stays in this browser. Use a close-up of your signature on white paper.</p>
          {source && <button onClick={()=>{reset();setSource(null)}} className="mt-3 cursor-pointer text-sm underline">Remove image</button>}
        </div>
        <div className="min-w-0">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><FiEdit3/>Output size in pixels</h2>
          <div className="grid grid-cols-2 gap-2">
            {presets.map(([w,h])=><button key={w+'x'+h} aria-pressed={w===+width && h===+height}
              onClick={()=>{reset();setWidth(String(w));setHeight(String(h))}}
              className="cursor-pointer rounded-xl border border-[#abc4b6] px-2 py-2 aria-pressed:bg-[#1D4533] aria-pressed:text-white">{w} × {h}</button>)}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
            {['Width','Height','Max KB'].map((label,i)=><label key={label}>{label}
              <input className={field} type="number" inputMode="numeric" min={i===2?1:16} max={i===2?1000:2000}
                value={[width,height,limit][i]} onChange={e=>{reset();[setWidth,setHeight,setLimit][i](e.target.value)}}/>
            </label>)}
          </div>
          {!valid && <p className="mt-2 text-sm text-red-800">Use whole numbers from 16 to 2,000 px and 1 to 1,000 KB.</p>}
          <label className="mt-4 flex items-center gap-2"><input type="checkbox" checked={trim} onChange={e=>{reset();setTrim(e.target.checked)}}/>Trim white margins</label>
          <label className="mt-3 block text-sm">Extra space on each side · {padding}%
            <input className="mt-2 block w-full accent-[#1D4533]" type="range" min="0" max="20" value={padding} onChange={e=>{reset();setPadding(+e.target.value)}}/>
          </label>
        </div>
      </fieldset>
      {source && trim && !source.ink && <p className="mt-4">No dark strokes detected. The full image will be used.</p>}
      <div aria-live="polite">
        {error && <p className="mt-4 text-red-800">{error}</p>}
        {result && <div className="mt-6 text-center">
          <div className="grid place-items-center rounded-2xl bg-stone-100 p-5">
            <img className="max-h-60 max-w-full object-contain shadow-sm" src={result.url} alt="Resized signature"/>
          </div>
          <p className="mt-3 font-semibold">{+width} × {+height} px · {(result.bytes/1000).toFixed(3)} KB</p>
          <p className="mt-1 text-sm">Check that all strokes are visible before downloading.</p>
        </div>}
      </div>
      {result ? <a className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#1D4533] p-4 font-semibold text-white" href={result.url} download={'signature-'+width+'x'+height+'.jpg'}><FiDownload/>Download JPG</a> :
        <button className="mt-5 w-full cursor-pointer rounded-xl bg-[#1D4533] p-4 font-semibold text-white disabled:opacity-50" disabled={busy || !source || !valid} onClick={resize}>{busy?'Working…':'Resize signature'}</button>}
    </section>
    <article className="mx-auto mt-10 max-w-2xl space-y-3 leading-7">
      <h2 className="text-2xl font-bold">How to resize a signature to 140 × 60 pixels under 20 KB</h2>
      <p>Choose a clear photo of your signature. Select 140 × 60, set Max KB to 20 and click Resize signature. The JPG must be smaller than 20,000 bytes. Pixora keeps the canvas at the exact dimensions you choose and fills unused space with white.</p>
      <h2 className="pt-3 text-xl font-bold">Why does my signature look small?</h2>
      <p>A shadow or a ruled line near the edge can keep the automatic trim from finding the margins. Crop out nearby text and shadows first. If light strokes disappear, turn off Trim white margins and resize again.</p>
      <h2 className="pt-3 text-xl font-bold">Which size should I use?</h2>
      <p>Check the form’s width, height, file format and any minimum size. A 20 KB maximum alone does not tell you the required dimensions. For a photo with only a file size limit, try the <Link className="underline" to="/tools/image-kb-reducer">Image KB Reducer</Link>.</p>
    </article>
  </div>
}
