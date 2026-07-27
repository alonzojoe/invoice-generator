import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'

// html2canvas paints text lower than the browser lays it out — measured at 7.5px for
// this document's type. Boxes are painted correctly, so anything that has to sit
// beside text (the section markers) ends up looking high. Correct it in the cloned
// document only, so the on-screen preview keeps its own correct alignment.
const PDF_TEXT_DRIFT_PX = 7.5

export async function exportInvoicePdf(node: HTMLElement, filename: string): Promise<void> {
  await document.fonts.ready
  const canvas = await html2canvas(node, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
    onclone: (cloned) => {
      cloned.querySelectorAll<HTMLElement>('[data-pdf-align-to-text]').forEach((el) => {
        el.style.position = 'relative'
        el.style.top = `${PDF_TEXT_DRIFT_PX}px`
      })
    },
  })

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
