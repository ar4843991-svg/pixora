// Only load the PDF engine on conversion. The worker ships with the matching package.
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

export async function openPdf(data) {
  const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs')
  pdf.GlobalWorkerOptions.workerSrc = workerUrl
  return pdf.getDocument({ data })
}
