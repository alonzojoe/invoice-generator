import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'

// The page is a photograph of text on white. PNG stores that losslessly and lands
// around 10 MB, which is enough to bounce off the stricter mail filters; JPEG at this
// quality is visually indistinguishable at print size and roughly an order of
// magnitude smaller. Safe here because the canvas is flattened onto opaque white.
const JPEG_QUALITY = 0.92

// html2canvas paints text a few pixels lower than the browser lays it out, so a link
// annotation placed on the DOM rect sits slightly high of the word it covers. Nudge
// down by the measured drift and pad, so the clickable area lands on the glyphs.
const TEXT_DRIFT_PX = 7
const LINK_PADDING_PX = 4

// html2canvas paints text-decoration at the baseline it laid out rather than the one it
// draws to, so a CSS underline lands mid-word and reads as a strikethrough. A border is
// a box, and boxes it places correctly — so on the clone the underline becomes a border,
// pushed down to meet the glyphs where they actually end up.
// 3px lands the rule 1.5px under the glyphs, matching the gap the browser's own
// underline leaves on screen. Left as-is it renders 2.5px *above* them — the
// strikethrough. Measured against the rendered bitmap, not guessed.
const UNDERLINE_OFFSET_PX = 3

/** A clickable region, held as fractions of the page so it survives the scale to A4. */
type PdfLink = { url: string; x: number; y: number; w: number; h: number }

type Rasterized = { canvas: HTMLCanvasElement; links: PdfLink[] }

// Rasterising the invoice where it sits — inside the preview dialog, which Radix
// positions with a transform — makes html2canvas lay words on top of each other
// ("Frontenddeveloperwork"). Copying it onto a plain off-screen stage first renders
// it correctly. Measuring the links here too keeps them free of that transform.
async function rasterize(node: HTMLElement): Promise<Rasterized> {
  const stage = document.createElement('div')
  stage.style.cssText = `position:fixed;top:0;left:-10000px;width:${node.offsetWidth}px;background:#ffffff;`
  stage.appendChild(node.cloneNode(true))
  document.body.appendChild(stage)

  try {
    const bounds = stage.getBoundingClientRect()
    const links = [...stage.querySelectorAll<HTMLAnchorElement>('a[href]')].map((anchor) => {
      const rect = anchor.getBoundingClientRect()
      anchor.style.textDecoration = 'none'
      anchor.style.borderBottom = '1px solid currentColor'
      anchor.style.paddingBottom = `${UNDERLINE_OFFSET_PX}px`
      return {
        url: anchor.href,
        x: (rect.left - bounds.left) / bounds.width,
        y: (rect.top - bounds.top + TEXT_DRIFT_PX - LINK_PADDING_PX) / bounds.height,
        w: rect.width / bounds.width,
        h: (rect.height + LINK_PADDING_PX * 2) / bounds.height,
      }
    })

    const canvas = await html2canvas(stage, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
    })
    return { canvas, links }
  } finally {
    stage.remove()
  }
}

export async function exportInvoicePdf(node: HTMLElement, filename: string): Promise<void> {
  await document.fonts.ready
  const { canvas, links } = await rasterize(node)

  const pdf = new jsPDF({ unit: 'px', format: 'a4', orientation: 'portrait' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const imgWidth = pageWidth
  const imgHeight = (canvas.height * imgWidth) / canvas.width
  const imgData = canvas.toDataURL('image/jpeg', JPEG_QUALITY)

  // Tolerance so a sub-pixel overflow past one page doesn't add a blank page.
  const TOLERANCE = 2
  let heightLeft = imgHeight
  let position = 0
  pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
  heightLeft -= pageHeight
  while (heightLeft > TOLERANCE) {
    position -= pageHeight
    pdf.addPage()
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight
  }

  // The image is drawn once per page at a negative offset, so a link's page is simply
  // how far down the whole document it falls.
  const pageCount = pdf.getNumberOfPages()
  for (const link of links) {
    const top = link.y * imgHeight
    const page = Math.floor(top / pageHeight)
    if (page >= pageCount) continue
    pdf.setPage(page + 1)
    pdf.link(link.x * imgWidth, top - page * pageHeight, link.w * imgWidth, link.h * imgHeight, {
      url: link.url,
    })
  }

  pdf.save(filename)
}
