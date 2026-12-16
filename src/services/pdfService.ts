/**
 * PDF invoice generation using jsPDF (client-side, no backend round-trip).
 *
 * Generates a professional A4 invoice from real order data only.
 * Never marks an unpaid order as paid.
 * Triggered AFTER a successful apiPlaceOrder() response — not before.
 */
import { jsPDF } from 'jspdf'
import type { DeliveryOrder } from '../types'
import { formatChoice } from '../types/customization'

// ─── Branding constants ───────────────────────────────────────────────────────
const BRAND_NAME = 'Chef Dharma'
const BRAND_TAGLINE = 'Food Delivery & Order Tracking'
const BRAND_ADDRESS = 'Dharma Kitchen, Chennai — Demo Restaurant'
const BRAND_COLOR = [232, 88, 10]   // brand-orange  #E8580A
const HEADER_BG   = [61, 31, 13]    // brand-brown   #3D1F0D
const LIGHT_BG    = [255, 248, 240] // brand-cream   #FFF8F0
const GRAY_TEXT   = [120, 80, 50]

// ─── Tax config (demo) ───────────────────────────────────────────────────────
const GST_RATE = 0.05  // 5% GST (demo — adjust for real use)

// ─── Helpers ─────────────────────────────────────────────────────────────────
const inr = (n: number) => `Rs.${n.toFixed(2)}`
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })

export function generateOrderPDF(order: DeliveryOrder): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = 210, margin = 15
  let y = 0

  // ── Header ────────────────────────────────────────────────────────────────
  doc.setFillColor(...(HEADER_BG as [number, number, number]))
  doc.rect(0, 0, W, 42, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text(BRAND_NAME, margin, 15)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(BRAND_TAGLINE, margin, 22)
  doc.text(BRAND_ADDRESS, margin, 28)

  // Orange "INVOICE" badge on the right
  doc.setFillColor(...(BRAND_COLOR as [number, number, number]))
  doc.roundedRect(W - 55, 10, 42, 12, 2, 2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('INVOICE', W - 34, 18.5, { align: 'center' })

  y = 50

  // ── Order meta row ────────────────────────────────────────────────────────
  doc.setFillColor(...(LIGHT_BG as [number, number, number]))
  doc.rect(margin, y, W - margin * 2, 22, 'F')

  doc.setTextColor(...(HEADER_BG as [number, number, number]))
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text(`Order ID: ${order.code}`, margin + 4, y + 8)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...(GRAY_TEXT as [number, number, number]))
  doc.text(`Placed: ${fmtDate(order.placedAt)}`, margin + 4, y + 15)
  doc.text(`Status: ${order.statusLabel}`, W - margin - 4, y + 8, { align: 'right' })
  doc.text(`Payment: Cash on Delivery (Unpaid)`, W - margin - 4, y + 15, { align: 'right' })

  y += 28

  // ── Customer / Address columns ────────────────────────────────────────────
  const colW = (W - margin * 2 - 6) / 2
  const col2 = margin + colW + 6

  // Customer box
  doc.setFillColor(250, 245, 240)
  doc.roundedRect(margin, y, colW, 32, 2, 2, 'F')
  doc.setTextColor(...(BRAND_COLOR as [number, number, number]))
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text('CUSTOMER', margin + 4, y + 7)
  doc.setTextColor(...(HEADER_BG as [number, number, number]))
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(order.customer.name, margin + 4, y + 14)
  doc.text(order.customer.phone, margin + 4, y + 20)
  doc.text(order.customer.email, margin + 4, y + 26, { maxWidth: colW - 8 })

  // Delivery address box
  doc.setFillColor(250, 245, 240)
  doc.roundedRect(col2, y, colW, 32, 2, 2, 'F')
  doc.setTextColor(...(BRAND_COLOR as [number, number, number]))
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text('DELIVERY ADDRESS', col2 + 4, y + 7)
  doc.setTextColor(...(HEADER_BG as [number, number, number]))
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  const addrLines = doc.splitTextToSize(
    `${order.address.label}: ${order.address.line1}, ${order.address.city} - ${order.address.pincode}`,
    colW - 8
  ) as string[]
  addrLines.forEach((line, i) => doc.text(line, col2 + 4, y + 14 + i * 6))

  y += 38

  // ── Items table header ────────────────────────────────────────────────────
  doc.setFillColor(...(BRAND_COLOR as [number, number, number]))
  doc.rect(margin, y, W - margin * 2, 8, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  const cols = { item: margin + 3, qty: 115, price: 135, addOn: 155, total: 180 }
  doc.text('ITEM', cols.item, y + 5.5)
  doc.text('QTY', cols.qty, y + 5.5)
  doc.text('PRICE', cols.price, y + 5.5)
  doc.text('EXTRAS', cols.addOn, y + 5.5)
  doc.text('TOTAL', cols.total, y + 5.5, { align: 'right' })
  y += 10

  // ── Items rows ────────────────────────────────────────────────────────────
  order.items.forEach((item, idx) => {
    const rowH = item.customization && (item.customization.chosen.length > 0 || item.customization.specialInstructions) ? 18 : 10
    if (y + rowH > 265) { doc.addPage(); y = 20 }

    if (idx % 2 === 0) {
      doc.setFillColor(255, 251, 247)
      doc.rect(margin, y, W - margin * 2, rowH, 'F')
    }

    doc.setTextColor(...(HEADER_BG as [number, number, number]))
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(item.name, cols.item, y + 6)
    doc.text(String(item.qty), cols.qty, y + 6)
    doc.text(inr(item.price), cols.price, y + 6)
    doc.text(item.addOnTotal ? inr(item.addOnTotal) : '—', cols.addOn, y + 6)
    doc.text(inr(item.lineTotal), cols.total, y + 6, { align: 'right' })

    // Customization details
    if (item.customization) {
      const summary = formatChoice(item.customization)
      if (summary) {
        doc.setFontSize(7)
        doc.setTextColor(...(GRAY_TEXT as [number, number, number]))
        const lines = doc.splitTextToSize(`  ↳ ${summary}`, 110) as string[]
        lines.forEach((l, li) => doc.text(l, cols.item + 2, y + 11 + li * 4))
      }
    }

    y += rowH
    // Thin separator
    doc.setDrawColor(240, 220, 200)
    doc.line(margin, y, W - margin, y)
    y += 1
  })

  y += 4

  // ── Totals ────────────────────────────────────────────────────────────────
  const totX = W - margin - 70
  const valX = W - margin

  const tax = Math.round(order.subtotal * GST_RATE)
  const grandTotal = order.subtotal + order.deliveryFee + tax

  const totals: [string, string, boolean][] = [
    ['Subtotal', inr(order.subtotal), false],
    ['Delivery Charge', order.deliveryFee === 0 ? 'FREE' : inr(order.deliveryFee), false],
    [`GST (${(GST_RATE * 100).toFixed(0)}%)`, inr(tax), false],
    ['Grand Total', inr(grandTotal), true],
  ]

  totals.forEach(([label, value, bold]) => {
    if (y > 270) { doc.addPage(); y = 20 }
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(bold ? 10 : 9)
    if (bold) {
      doc.setFillColor(...(BRAND_COLOR as [number, number, number]))
      doc.rect(margin, y - 2, W - margin * 2, 10, 'F')
      doc.setTextColor(255, 255, 255)
    } else {
      doc.setTextColor(...(HEADER_BG as [number, number, number]))
    }
    doc.text(label, totX, y + 5)
    doc.text(value, valX, y + 5, { align: 'right' })
    y += (bold ? 12 : 7)
  })

  y += 6
  // Payment disclaimer
  doc.setFontSize(8)
  doc.setFont('helvetica', 'italic')
  doc.setTextColor(...(GRAY_TEXT as [number, number, number]))
  doc.text('Payment Method: Cash on Delivery  |  Payment Status: Pending', margin, y)

  y += 10

  // ── Thank-you footer ─────────────────────────────────────────────────────
  if (y + 24 > 285) { doc.addPage(); y = 20 }
  doc.setFillColor(...(HEADER_BG as [number, number, number]))
  doc.rect(0, y, W, 24, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Thank you for ordering from Chef Dharma!', W / 2, y + 9, { align: 'center' })
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(255, 220, 180)
  doc.text('Your Ingredients. Your Taste. Your AI Chef.', W / 2, y + 16, { align: 'center' })

  // ── Save ─────────────────────────────────────────────────────────────────
  doc.save(`ChefDharma_Order_${order.code}.pdf`)
}
