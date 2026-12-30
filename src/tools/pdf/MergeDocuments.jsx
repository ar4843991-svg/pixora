import { useState } from 'react'
import { Link } from 'react-router-dom'
import ToolPageSEO from '../../components/ToolPageSEO'

export default function MergeDocuments() {
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const button = 'rounded-lg border border-[#F9D2BA] px-3 py-2 text-sm disabled:opacity-40'
  function change(next) {
    setFiles(next)
    setMessage('')
  }
  function move(i, j) {
    const next = [...files]
    next.splice(j, 0, next.splice(i, 1)[0])
    change(next)
  }
  async function merge() {
    setBusy(true)
    setMessage('')
    try {
      const { PDFDocument } = await import('pdf-lib')
      const result = await PDFDocument.create()
      for (const file of files) {
        const doc = await PDFDocument.load(await file.arrayBuffer())
        const pages = await result.copyPages(doc, doc.getPageIndices())
        for (const page of pages) result.addPage(page)
      }
      const url = URL.createObjectURL(new Blob([await result.save()], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'pixora-merged.pdf'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      setMessage('Download started. Total pages: ' + result.getPageCount())
    } catch {
      setMessage('Could not combine these files. Check for damaged or password-protected PDFs and try again.')
    } finally {
      setBusy(false)
    }
  }
  return <section className="mx-auto min-h-[70vh] max-w-3xl px-5 py-14 text-[#1D4533]">
    <ToolPageSEO title="Free PDF Merger – Combine PDFs Online" description="Merge PDF files in your browser. Add documents, arrange them in the right order and download one combined PDF without uploading your files." />
    <Link to="/tools">← All tools</Link>
    <h1 className="mt-6 text-4xl font-bold">PDF Merger</h1>
    <p className="my-5">Combine two or more PDFs into one document. Your files stay in this browser.</p>
    <fieldset disabled={busy} className="min-w-0 rounded-2xl border border-[#F9D2BA] bg-white p-6">
      <label className="block font-semibold">Add PDF files
        <input type="file" multiple accept=".pdf,application/pdf" className="mt-3 block w-full rounded-xl border-2 border-dashed border-[#F9D2BA] p-5 file:mr-3 file:cursor-pointer file:rounded-lg file:bg-[#F7EAE0] file:p-3"
          onChange={e => {
            const list = [...files, ...e.target.files]
            e.target.value = ''
            if (list.some(f => !/\.pdf$/i.test(f.name) || !f.size) || list.reduce((n,f) => n + f.size,0) > 20*1024*1024) {
              setMessage('Choose non-empty PDFs up to 20 MB in total.')
              return
            }
            change(list)
          }} />
      </label>
      <p className="my-3 text-sm">20 MB total · Files are merged from top to bottom.</p>
      <ol>{files.map((f,i) => <li key={i} className="flex flex-wrap items-center gap-2 border-t border-[#F7EAE0] py-3">
        <span className="mr-auto break-all">{i+1}. {f.name}</span>
        <button className={button} disabled={!i} onClick={() => move(i,i-1)}>Up</button>
        <button className={button} disabled={i===files.length-1} onClick={() => move(i,i+1)}>Down</button>
        <button className={button} onClick={() => change(files.filter((_,j) => i!==j))}>Remove</button>
      </li>)}</ol>
      <button disabled={files.length<2} onClick={merge} className="mt-5 w-full rounded-xl bg-[#1D4533] p-4 font-semibold text-white disabled:opacity-50">{busy ? 'Merging…' : 'Merge & download PDF'}</button>
      <p role="status" className="mt-3 text-[#5E3122]">{message}</p>
    </fieldset>
    <h2 className="mb-3 mt-9 text-xl font-bold">How to combine PDF files</h2>
    <p>Add your documents together or one at a time. Move the cover sheet to the top and any appendices to the bottom. Each file keeps its original page order. Select Merge &amp; download PDF to save the combined copy.</p>
    <p className="mt-4">Use ordinary, unencrypted documents. Bookmarks, interactive forms and digital signatures may not carry over. Keep your originals.</p>
    <p className="mt-4">Starting with photos? <Link className="underline" to="/tools/jpg-to-pdf">Convert JPG to PDF</Link> first.</p>
  </section>
}
