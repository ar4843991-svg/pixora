import NotFound from './NotFound'
import { Link, useParams } from 'react-router-dom'
import SEO from '../components/SEO'
import { FiArrowRight } from 'react-icons/fi'

const guides = [
  ['smaller-photo','How to fit a photo under a 500 KB limit',
    'Work through a photo upload limit while keeping faces and small details clear.',
    [['Read the upload instructions first','Suppose a form asks for a JPG under 500 KB with a minimum width of 1000 pixels. Write down all three requirements. A small WebP file will still fail the JPG check. Make a copy of your original photo so you can start again without stacking several rounds of compression.'],
    ['Reduce unnecessary pixels','A 4000 × 3000 photo contains 12 million pixels. With the aspect ratio locked, resizing it to 1600 × 1200 keeps 1.92 million. That leaves room above the minimum width. The file size will depend on the picture itself. A busy tree canopy takes more space than a plain wall at the same settings.'],
    ['Adjust one setting at a time','Check the resized file first. If it is still too big, open it in Image Compressor and try 80% quality. Compare the result at full size, especially hair, text and edges. Try 70% from the same resized source if necessary. The percentage controls quality, so 70% does not predict a 30% reduction.'],
    ['Leave a little room','For a strict 500 KB limit, aim for about 480 KB or less. If a rounded size looks close, use the file properties to check the exact byte count. Open the final download and confirm the dimensions before submitting it.']]],
  ['resize-without-stretching','Resize a photo without stretching it',
    'Use a shop listing as an example to decide when to resize, crop or add borders.',
    [['Check the shape','A 3000 × 2000 landscape photo is three units wide for every two units high. A shop asking for 1200 × 1200 wants a square. Typing both numbers with the aspect ratio unlocked makes a round watch look oval.'],
    ['When the box is a maximum','Keep Lock aspect ratio on and enter 1200 for width. A 1200 × 800 result fits inside a 1200 × 1200 box. For a portrait photo, enter the limit on the taller side instead.'],
    ['When the square is compulsory','Use a photo editor to crop a copy to a square before resizing. On our 3000 × 2000 example, a centered square removes 500 pixels from each side. If that would cut off a strap, place the full 1200 × 800 image on a square canvas with 200 pixels of space above and below. Pixora’s resizer changes dimensions without adding those borders.'],
    ['Check the thumbnail','Look at the image as small as a search result. Check that the product fills the frame and any writing is legible. If your source was tiny, a larger export cannot recreate fine markings. Go back to the original camera file where possible.']]],
  ['jpg-png-webp','JPG, PNG or WebP for a product page?',
    'Choose an image format for photographs, logos and screenshots using a simple comparison.',
    [['A photo of a necklace','Use a camera original for your master copy. Try a WebP version for the product page if your storefront accepts it. Compare the chain links and reflections at the intended display size. Keep a JPG available for marketplaces that specifically request it.'],
    ['A logo on a colored background','Start with a transparent PNG. Preview it over both a dark and a light background to spot unwanted edges. Converting a JPG to PNG preserves the existing background pixels. Removing a white background requires a separate editing step.'],
    ['A screenshot with prices','Zoom in on decimal points and small type. PNG often keeps these edges crisp. Converting a previously compressed JPG into PNG cannot repair fuzzy lettering. Capture the screen again as PNG if you still have the source.'],
    ['Compare the downloads fairly','Keep the pixel dimensions the same and change only the format. For example, if a 600 KB JPG becomes a 390 KB WebP, the saving is 210 KB, or 35%. Check the actual sizes on your device. Keep the smaller result only if it looks good and works in the destination app.']]],
  ['assemble-pdf','Combine scans and PDFs in the right order',
    'Turn photos and existing documents into a single readable PDF and check the final pages.',
    [['Plan the page order','Imagine a one-page cover, a three-page report and two receipt photos. The finished file should have six pages. Give the source files short names beginning with 01, 02, 03 and 04 so you can check the order after selecting them.'],
    ['Prepare the photos','Rotate each receipt upright in your photo editor. Crop out the table but keep the date and total visible. Use JPG to PDF once for each image. Open each saved PDF before adding it to the merger. A photo may have different page dimensions from your report.'],
    ['Arrange the documents','Add the cover, report and converted receipts to PDF Merger. Keep the combined inputs within 20 MB. Put the cover first and the receipts last. Each document keeps its internal page order. If page two belongs at the end, rearrange that document in a PDF editor first.'],
    ['Check before sending','Open the merged download independently and check pages 1, 4, 5 and 6. Look for sideways receipts and cut-off text. Keep signed originals separately because merging can invalidate signatures. For interactive forms, verify that completed fields are visible.']]],
  ['pdf-page-images','Export PDF pages as readable images',
    'Pick an export format for diagrams or photographs and avoid losing detail when sharing.',
    [['Start with the destination','If someone needs to search, copy text or follow links, share the original PDF when appropriate. An exported image captures the page appearance and loses those document features. Use images when a presentation or upload form requires a picture.'],
    ['Choose one test page','For a chart, try PDF to PNG and inspect the smallest axis label. For a photographic brochure, try PDF to JPG and check fine textures and color gradients. Compare both versions when a page combines text and photographs.'],
    ['Keep pages in order','For a single slide, download just the image you need from the converted results. For a longer handout, download the ZIP, extract it and check the sequence before sharing. Use names such as page-01 and page-10 so a file picker sorts numbered pages predictably.'],
    ['If the browser struggles','A PDF can store a drawing compactly, but turning it into pixels requires memory. One 2000 × 3000 image needs about 24 MB for a four-channel pixel buffer alone. If a long export stalls, split a copy into shorter documents with a PDF editor and process one at a time.']]]
]

const tips = {
  'image-compressor':[0,'Check a 500 KB upload limit','Start with a JPG at 80% quality and compare the downloaded size with the limit. If small text blurs, try reducing oversized dimensions first.'],
  'image-resizer':[1,'Keep a product photo in proportion','With the ratio locked, changing a 3000 × 2000 photo to 1200 pixels wide gives a height of 800 pixels.'],
  'jpg-to-png':[2,'Check the background','A white JPG background stays white in PNG. If you need transparency, remove the background separately before publishing.'],
  'webp-converter':[2,'Compare images at the same width','Check reflections and fine text against your original. Keep the JPG or PNG if the WebP download is larger.'],
  'jpg-to-pdf':[3,'Build a receipt bundle','Turn each receipt into a separate PDF, check the orientation, then combine the documents in PDF Merger.'],
  'pdf-merger':[3,'Check the final page count','A two-page invoice and three one-page receipts should make five pages. Check the first and last receipt in the saved PDF.'],
  'pdf-to-jpg':[4,'Share a brochure page','Check gradients and small captions in the downloaded JPG. Retain the PDF for readers who need clickable links.'],
  'pdf-to-png':[4,'Preserve a chart','Open the exported PNG at full size and check the smallest axis labels before placing it on a slide.']
}

const panel = 'mx-auto max-w-3xl px-5 py-14 text-[#1D4533] leading-7'
const link = 'inline-flex items-center gap-2 font-semibold underline underline-offset-4 hover:text-[#854229]'
function Heading({title,description}) {
  return <><SEO title={title+' | Pixora'} description={description}/>
    <h1 className="mt-5 text-4xl font-bold tracking-tight leading-tight">{title}</h1>
    <p className="mt-4 text-lg text-gray-700">{description}</p></>
}

export function ToolTip({path}) {
  const tip = path.startsWith('/tools/') && tips[path.slice(7).replace(/\/$/,'')]
  if (!Array.isArray(tip)) return null
  const [id,title,text]=tip
  return <aside className="mx-auto max-w-4xl px-5"><div className="rounded-2xl bg-white p-7 text-[#1D4533]">
    <h2 className="text-xl font-bold">{title}</h2><p className="my-3 leading-7 text-gray-700">{text}</p>
    <Link className={link} to={'/guides/'+guides[id][0]}>{guides[id][1]} <FiArrowRight/></Link></div></aside>
}

export function Guides(){
  return <section className={panel}><Heading title="Image and PDF guides" description="Start with a real file task. Follow a worked example, then try it with your own copy."/>
    {guides.map(([slug,title,intro])=><Link key={slug} to={'/guides/'+slug} className="mt-5 block rounded-2xl bg-white p-6 shadow-sm hover:shadow-md">
      <h2 className="text-xl font-bold">{title} →</h2><p className="mt-2 text-gray-700">{intro}</p></Link>)}</section>
}

const articles = guides.map(([slug,title,description,parts],index)=>({
  slug, page:<article className={panel}><Link className={link} to="/guides">← All guides</Link>
    <Heading title={title} description={description}/>
    {parts.map(([label,body])=><section key={label}><h2 className="mt-9 mb-2 text-2xl font-bold">{label}</h2><p className="text-gray-800">{body}</p></section>)}
    <div className="mt-10 flex flex-wrap gap-3">{Object.entries(tips).filter(([,t])=>t[0]===index).map(([name])=>
      <Link className="rounded-xl bg-[#1D4533] px-4 py-2 text-white capitalize" key={name} to={'/tools/'+name}>{name.replaceAll('-', ' ').replace(/jpg|pdf|png|webp/g,x=>x==='webp'?'WebP':x.toUpperCase())} →</Link>)}</div>
  </article>
}))

export function Contact(){
  return <section className={panel}><Heading title="Contact Pixora" description="Report a problem with a tool or suggest a change through the Pixora project on GitHub."/>
    <h2 className="mt-8 text-2xl font-bold">What to include</h2>
    <p className="my-4">Give the tool name, browser, file format, approximate size and what you expected. For example, “In Chrome on Android, a 4 MB JPG preview appears but the download button stays inactive.” Try reproducing the issue with a blank sample.</p>
    <p className="mb-6 rounded-xl bg-white p-5"><strong>Reports are public.</strong> You need a GitHub account to post. Leave out personal information, original files, private links and screenshots containing sensitive details. For privacy questions, describe the feature in general terms.</p>
    <a className={link} href="https://github.com/ar4843991-svg/pixora/issues">View or create a GitHub issue <FiArrowRight/></a></section>
}

export function Terms(){
  return <section className={panel}><Heading title="Terms of use" description="Guidelines for using Pixora’s free browser tools and working with downloaded files."/>
    <h2 className="mt-8 text-2xl font-bold">Your files</h2><p>Use files you own or have permission to process. You keep your rights to your materials. Avoid using Pixora to violate another person’s privacy or intellectual property rights.</p>
    <h2 className="mt-8 text-2xl font-bold">Check each download</h2><p>Keep a separate copy of the original. Conversion can change image quality, metadata, formatting and interactive elements. Check documents before relying on them, especially signed PDFs. Browser support and available memory can affect results.</p>
    <h2 className="mt-8 text-2xl font-bold">Fair use of the service</h2><p>Do not interfere with other visitors, overload the service or use it to distribute harmful files. Tools and limits may change as we improve compatibility.</p>
    <h2 className="mt-8 text-2xl font-bold">Privacy and support</h2><p>Read our <Link className={link} to="/privacy">privacy policy</Link> for information about cookies and third parties. You can also <Link className={link} to="/contact">contact Pixora</Link> about these guidelines.</p></section>
}

export function GuideArticle(){
  const { slug } = useParams()
  return articles.find(article => article.slug === slug)?.page ?? <NotFound/>
}
