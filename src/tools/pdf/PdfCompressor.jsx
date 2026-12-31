import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiMinimize2, FiUploadCloud, FiShield, FiDownload, FiTrash2, FiFileText } from 'react-icons/fi'
import ToolPageSEO from '../../components/ToolPageSEO'
import { openPdf } from '../../utils/openPdf'

const presets = [100, 200, 500, 1000]
const levels = [[2,0.9],[1.75,0.8],[1.5,0.72],[1.25,0.62],[1,0.51],[0.8,0.42],[0.65,0.32],[0.5,0.25]]
const maxBytes = 20*1024*1024
const size = bytes => bytes >= 1000000 ? (bytes/1000000).toFixed(2)+' MB' : (bytes/1000).toFixed(2)+' KB'
const button = 'flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4533] px-4 py-3 font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40'

async function rasterize(doc, PDFDocument, level, update) {
  const [scale, quality] = level
  const output = await PDFDocument.create()
  for (let i=1; i<=doc.numPages; i++) {
    update(i)
    const page = await doc.getPage(i)
    const base = page.getViewport({scale:1})
    const safeScale = Math.min(scale, 3600 / Math.max(base.width,base.height), Math.sqrt(5000000/(base.width*base.height)))
    const view = page.getViewport({scale:safeScale})
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1,Math.ceil(view.width))
    canvas.height = Math.max(1,Math.ceil(view.height))
    try {
      const ctx = canvas.getContext('2d',{alpha:false})
      await page.render({canvasContext:ctx,viewport:view,background:'#ffffff'}).promise
      const jpg = await new Promise((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(Error('Image encoding failed')),'image/jpeg',quality))
      const image = await output.embedJpg(await jpg.arrayBuffer())
      const sheet = output.addPage([base.width,base.height])
      sheet.drawImage(image,{x:0,y:0,width:base.width,height:base.height})
    } finally {
      canvas.width=0; canvas.height=0; page.cleanup()
    }
  }
  return new Blob([await output.save({useObjectStreams:true})],{type:'application/pdf'})
}

export default function PdfCompressor() {
  const [file,setFile] = useState(null)
  const [target,setTarget] = useState('500')
  const [mode,setMode] = useState('1')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [progress,setProgress] = useState('')
  const [result,setResult] = useState(null)
  const [consent,setConsent] = useState(false)
  const valid = /^\d+$/.test(target) && +target>=10 && +target<=20000

  function clearResult() { setResult(null);setError('');setProgress('') }
  function choose(file) {
    if (!file || busy) return
    clearResult()
    setFile(null);setConsent(false)
    if (!/\.pdf$/i.test(file.name) || !file.size || file.size > maxBytes) {
      setError('Choose a non-empty PDF file up to 20 MB.')
      return
    }
    setFile(file)
  }

  async function compress() {
    if (!file || !valid || busy || !consent) return
    clearResult(); setBusy(true);setProgress('Reading PDF…')
    let task
    try {
      const limit = +target * 1000
      task = await openPdf(await file.arrayBuffer())
      const doc = await task.promise
      if (doc.numPages > 30) throw Error('This tool supports up to 30 pages. Split larger documents first.')
      if (file.size <= limit) {
        setResult({blob:file,pages:doc.numPages,original:true,met:true})
        return
      }
      const { PDFDocument } = await import('pdf-lib')
      let best = file
      const start = Number(mode)
      for (let pass=start; pass<levels.length; pass++) {
        const output = await rasterize(doc, PDFDocument,levels[pass], i=>setProgress('Compression attempt '+(pass-start+1)+' of '+(levels.length-start)+' · Page '+i+' of '+doc.numPages))
        if (output.size < best.size) best=output
        if (output.size <= limit) break
      }
      setResult({blob:best,pages:doc.numPages,original:best===file,met:best.size<=limit})
    } catch (err) {
      setError(err.message?.startsWith('This tool supports') ? err.message : 'Unable to read or compress this PDF. Try a valid, unencrypted PDF.')
    } finally {
      if (task) await task.destroy().catch(()=>{})
      setBusy(false);setProgress('')
    }
  }
  function download() {
    if (!result) return
    const url=URL.createObjectURL(result.blob)
    const a=document.createElement('a')
    a.href=url;a.download=result.original?'pixora-original.pdf':'pixora-compressed.pdf';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }

  return <section className="mx-auto max-w-4xl px-4 py-12 text-[#1D4533] sm:py-16">
    <ToolPageSEO title="Compress PDF to 100 KB, 200 KB or Custom Size Online" description="Reduce PDF file size toward 100 KB, 200 KB, 500 KB or a custom target. Compress scanned PDF pages in your browser, compare sizes and download the result."/>
    <Link to="/tools" className="inline-flex items-center gap-2 text-sm font-medium hover:underline"><FiArrowLeft size={16}/> Back to all tools</Link>
    <header className="mb-8 mt-7 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F9D2BA]"><FiMinimize2 size={27}/></div>
      <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">PDF Compressor</h1>
      <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">Reduce the file size of scanned PDFs. Set a target, adjust quality and download a smaller PDF when possible.</p>
    </header>
    <div className="rounded-2xl border border-[#F9D2BA] bg-white p-4 shadow-sm sm:p-8">
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();choose(e.dataTransfer.files[0])}} className="rounded-xl border-2 border-dashed border-[#1D4533]/30 bg-[#F7EAE0]/50 p-5 text-center">
          {file?<FiFileText className="mx-auto mb-3" size={26}/>:<FiUploadCloud className="mx-auto mb-3" size={26}/>}
          {file&&<p className="mb-3 break-all text-sm font-medium">{file.name} · {size(file.size)}</p>}
          <label className="inline-flex cursor-pointer rounded-lg bg-[#1D4533] px-5 py-2.5 text-sm font-semibold text-white focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#1D4533]">{file?'Replace PDF':'Choose PDF'}<input aria-label="Choose PDF" className="sr-only" type="file" accept=".pdf,application/pdf" onChange={e=>{const chosen=e.target.files[0]; e.target.value='';choose(chosen)}}/></label>
          {file&&<button aria-label="Remove PDF" type="button" className="ml-2 inline-flex rounded-lg p-2.5 align-middle hover:bg-red-50" onClick={()=>{setFile(null);setConsent(false);clearResult()}}><FiTrash2 size={18}/></button>}
          <p className="mt-2 text-xs text-gray-600">PDF · Up to 20 MB and 30 pages</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold" htmlFor="target-kb">Target file size (KB)</label>
            <div className="mt-2 grid grid-cols-2 gap-2">{presets.map(p=><button key={p} type="button" aria-pressed={target===String(p)} onClick={()=>{setTarget(String(p));clearResult()}} className={'rounded-lg border px-3 py-2 text-sm font-medium '+(target===String(p)?'border-[#1D4533] bg-[#1D4533] text-white':'border-stone-300 hover:bg-[#F7EAE0]')}>{p===1000?'1 MB':p+' KB'}</button>)}</div>
            <input id="target-kb" type="number" min="10" max="20000" step="1" value={target} onChange={e=>{setTarget(e.target.value);clearResult()}} className="mt-2 w-full rounded-lg border border-stone-300 p-2.5 text-base"/>
            {!valid&&<p role="alert" className="mt-1 text-sm text-red-700">Enter a whole number from 10 to 20,000 KB.</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold">Starting quality
              <select value={mode} onChange={e=>{setMode(e.target.value);clearResult()}} className="mt-2 w-full rounded-lg border border-stone-300 bg-white p-2.5 text-base">
                <option value="0">Higher quality</option><option value="1">Balanced</option><option value="3">Smaller file</option>
              </select>
            </label>
            <p className="mt-2 text-xs leading-5 text-gray-600">Quality may decrease further to approach your limit. Very small targets may not be achievable.</p>
          </div>
        </div>
        <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950">
          <input type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);clearResult()}} className="mt-1 h-4 w-4 shrink-0 accent-[#1D4533]"/>
          <span>I understand compressed pages become images: selectable text, links, interactive forms and digital signatures will not be preserved. Keep the original.</span>
        </label>
        <button type="button" className={button} disabled={!file||!valid||!consent||busy} onClick={compress}>{busy?'Compressing…':'Compress PDF'}</button>
      </fieldset>
      {progress&&<p role="status" className="mt-4 rounded-lg bg-[#F7EAE0] p-3 text-sm">{progress}</p>}
      {error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {result&&<div className="mt-5 rounded-xl border border-[#F9D2BA] p-4">
        <h2 className="font-semibold">Compression result</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-stone-100 p-3"><p className="text-xs text-gray-600">Original</p><p className="mt-1 text-lg font-bold">{size(file.size)}</p></div>
          <div className="rounded-lg bg-[#F7EAE0] p-3"><p className="text-xs text-gray-600">{result.original?'Unchanged':'Compressed'}</p><p className="mt-1 text-lg font-bold">{size(result.blob.size)}</p></div>
        </div>
        <p role="status" className="mt-3 text-sm font-medium">{result.original?(result.met?'Already meets the target; original retained.':'No reduction achieved; original retained.'):(result.met?'Target reached.':'Target not reached. Smallest result available.')} {result.pages} page{result.pages===1?'':'s'} · {((1-result.blob.size/file.size)*100).toFixed(1)}% smaller</p>
        <button type="button" className={button+' mt-4'} onClick={download}><FiDownload size={18}/> {result.original?'Download original PDF':'Download compressed PDF'}</button>
      </div>}
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#F7EAE0] p-3 text-sm leading-6"><FiShield className="mt-1 shrink-0" size={18}/>Your PDF is processed locally in your browser. No document upload is required.</div>
    </div>
    <section className="mt-8 rounded-2xl border border-[#F9D2BA] bg-white p-5 sm:p-8 text-sm leading-6 text-gray-600">
      <h2 className="text-xl font-bold text-[#1D4533]">How to compress a PDF to 100 KB or 200 KB</h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5"><li>Select a non-encrypted PDF with up to 30 pages.</li><li>Choose a target size and starting quality, then accept the flattening notice.</li><li>Compare the original and compressed sizes. Download the result and check that the text is readable.</li></ol>
      <h2 className="mt-7 text-xl font-bold text-[#1D4533]">Frequently asked questions</h2>
      <div className="mt-4 space-y-4"><div><h3 className="font-semibold text-[#1D4533]">Is the target size guaranteed?</h3><p>No. Very small limits may be impossible at usable image quality. The tool reports the actual size and never claims an unmet target was reached.</p></div><div><h3 className="font-semibold text-[#1D4533]">Will the PDF keep the same pages?</h3><p>Page order and displayed dimensions are preserved, but compressed pages are flattened into images. This is best for scanned documents, not editable or signed PDFs.</p></div><div><h3 className="font-semibold text-[#1D4533]">Does the PDF leave my device?</h3><p>No. The conversion runs inside your browser.</p></div>
      <p>Working with images instead? Try <Link to="/tools/image-kb-reducer" className="font-semibold text-[#1D4533] underline">Image KB Reducer</Link> or <Link to="/tools/jpg-to-pdf" className="font-semibold text-[#1D4533] underline">JPG to PDF</Link>.</p></div>
    </section>
  </section>
}
