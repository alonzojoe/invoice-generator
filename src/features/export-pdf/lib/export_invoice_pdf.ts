import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'

// Rasterising the invoice where it sits — inside the preview dialog, which Radix
// positions with a transform — makes html2canvas lay words on top of each other
// ("Frontenddeveloperwork"). Copying it onto a plain off-screen stage first renders
// it correctly. The html2canvas options themselves are unchanged.
async function rasterize(node: HTMLElement): Promise<HTMLCanvasElement> {
  const stage = document.createElement('div')
  stage.style.cssText = `position:fixed;top:0;left:-10000px;width:${node.offsetWidth}px;background:#ffffff;`
  stage.appendChild(node.cloneNode(true))
  document.body.appendChild(stage)

  try {
    return await html2canvas(stage, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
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
