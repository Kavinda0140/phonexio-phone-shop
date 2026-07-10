import jsPDF from 'jspdf'

// Generates a PDF receipt and triggers a browser download
export function generateReceiptPDF({ orderId, items, shipping, paymentMethod, subtotal, shippingCost, tax, total }) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  let y = 20

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('Phonexio', 14, y)

  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Order Receipt', pageWidth - 14, y, { align: 'right' })

  y += 6
  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text('125, Galle Road, Bambalapitiya, Colombo 04, Sri Lanka', 14, y)
  doc.setTextColor(0)

  y += 10
  doc.setDrawColor(220)
  doc.line(14, y, pageWidth - 14, y)

  // ── Order meta ──────────────────────────────────────────────────────────
  y += 10
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Order ID:', 14, y)
  doc.setFont('helvetica', 'normal')
  doc.text(String(orderId), 45, y)

  doc.setFont('helvetica', 'bold')
  doc.text('Date:', pageWidth / 2, y)
  doc.setFont('helvetica', 'normal')
  doc.text(new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }), pageWidth / 2 + 20, y)

  y += 7
  doc.setFont('helvetica', 'bold')
  doc.text('Payment Method:', 14, y)
  doc.setFont('helvetica', 'normal')
  doc.text(paymentMethod === 'paypal' ? 'PayPal' : 'Credit Card', 45, y)

  // ── Shipping address ────────────────────────────────────────────────────
  y += 12
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Shipping Address', 14, y)
  y += 6
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`${shipping.firstName} ${shipping.lastName}`, 14, y)
  y += 5
  doc.text(`${shipping.address}, ${shipping.city} ${shipping.postalCode}`, 14, y)
  y += 5
  doc.text(`Phone: ${shipping.phone || 'N/A'}`, 14, y)

  // ── Items table ─────────────────────────────────────────────────────────
  y += 12
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Items', 14, y)

  y += 6
  doc.setFillColor(240, 240, 240)
  doc.rect(14, y - 4, pageWidth - 28, 8, 'F')
  doc.setFontSize(9)
  doc.text('Item', 16, y + 1)
  doc.text('Qty', pageWidth - 70, y + 1)
  doc.text('Price', pageWidth - 45, y + 1)
  doc.text('Total', pageWidth - 20, y + 1, { align: 'right' })

  y += 10
  doc.setFont('helvetica', 'normal')
  items.forEach((item) => {
  const itemName = item.name.length > 40 ? item.name.slice(0, 40) + '...' : item.name

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(0)
  doc.text(itemName, 16, y)
  doc.text(String(item.quantity), pageWidth - 70, y)
  doc.text(`$${item.price.toLocaleString()}`, pageWidth - 45, y)
  doc.text(`$${(item.price * item.quantity).toLocaleString()}`, pageWidth - 20, y, { align: 'right' })

  // Selected variant (Finish / Storage)
  const variantParts = []
  if (item.color) variantParts.push(`Finish: ${item.color}`)
  if (item.storage) variantParts.push(`Storage: ${item.storage}`)
  if (variantParts.length > 0) {
    y += 5
    doc.setFontSize(8)
    doc.setTextColor(130)
    doc.text(variantParts.join('   •   '), 16, y)
  }

  // Static specs (Chip / Display / Battery / OS)
  if (item.specs && item.specs.length > 0) {
    y += 5
    doc.setFontSize(8)
    doc.setTextColor(130)
    const specsLine = item.specs.map(s => `${s.label}: ${s.value}`).join('   •   ')
    doc.text(specsLine.length > 95 ? specsLine.slice(0, 95) + '...' : specsLine, 16, y)
  }

  doc.setTextColor(0)
  y += 9
})

  y += 4
  doc.setDrawColor(220)
  doc.line(14, y, pageWidth - 14, y)

  // ── Totals ──────────────────────────────────────────────────────────────
  y += 10
  const totalsX = pageWidth - 70
  doc.setFontSize(10)

  doc.text('Subtotal:', totalsX, y)
  doc.text(`$${subtotal.toLocaleString()}`, pageWidth - 14, y, { align: 'right' })

  y += 6
  doc.text('Shipping:', totalsX, y)
  doc.text(shippingCost === 0 ? 'FREE' : `$${shippingCost}`, pageWidth - 14, y, { align: 'right' })

  y += 6
  doc.text('Tax (8%):', totalsX, y)
  doc.text(`$${tax}`, pageWidth - 14, y, { align: 'right' })

  y += 8
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Total:', totalsX, y)
  doc.text(`$${total.toLocaleString()}`, pageWidth - 14, y, { align: 'right' })

  // ── Footer ──────────────────────────────────────────────────────────────
  y += 20
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(140)
  doc.text('Thank you for shopping with Phonexio!', pageWidth / 2, y, { align: 'center' })
  y += 5
  doc.text('For support, contact Admin@phonexio.tech', pageWidth / 2, y, { align: 'center' })
  y += 5
  doc.text('Hotline: +94 77 123 9876', pageWidth / 2, y, { align: 'center' })

  // ── Download ────────────────────────────────────────────────────────────
  doc.save(`Phonexio-Receipt-${orderId}.pdf`)
}