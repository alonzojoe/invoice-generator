import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'

// html2canvas paints text lower than the browser lays it out — measured at 7px for
// this document's type. Boxes are painted correctly, so anything that has to sit
// beside text (the section markers) ends up looking high. Correct it in the cloned
// document only, so the on-screen preview keeps its own correct alignment.
const PDF_TEXT_DRIFT_PX = 7

// html2canvas derives its scale from the node's live surroundings. Inside the preview
// dialog — which Radix positions with a transform and animates with a scale — it
// settles on a fractional scale (measured 1.90 instead of 2), and the rounding that
// follows packs words on top of each other. Rasterise a detached copy on a plain,
// explicitly sized stage so the PDF never depends on how the preview is displayed.
async function rasterize(node: HTMLElement): Promise<HTMLCanvasElement> {
  const width = node.offsetWidth
  const stage = document.createElement('div')
  stage.style.cssText = `position:fixed;top:0;left:-10000px;width:${width}px;background:#ffffff;`
  stage.appendChild(node.cloneNode(true))
  document.body.appendChild(stage)

  try {
    const height = Math.ceil(stage.getBoundingClientRect().height)
    return await html2canvas(stage, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      width,
      height,
      windowWidth: width,
      windowHeight: height,
      onclone: (cloned) => {
        cloned.querySelectorAll<HTMLElement>('[data-pdf-align-to-text]').forEach((el) => {
          el.style.position = 'relative'
          el.style.top = `${PDF_TEXT_DRIFT_PX}px`
        })
      },
    })
  } finally {
    stage.remove()
  }
}

export async function exportInvoicePdf(node: HTMLElement, filename: string): Promise<void> {
  await document.fonts.ready
  const canvas = await rasterize(node)

  const pdf = new jsPDF({ unit: 'px', format: 'a4', orientation: 'portrait' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const imgWidth = pageWidth
  const imgHeight = (canvas.height * imgWidth) / canvas.width
  const imgData = canvas.toDataURL('image/png')

  // Tolerance so a sub-pixel overflow past one page doesn't add a blank page.
  const TOLERANCE = 2
  let heightLeft = imgHeight
  let position = 0
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
  heightLeft -= pageHeight
  while (heightLeft > TOLERANCE) {
    position -= pageHeight
    pdf.addPage()
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight
  }

  pdf.save(filename)
}
