export const INVOICE_COLORS = {
  cream: "#FBF7F0",
  blush: "#F9DDE0",
  sage: "#CFE8C4",
  cocoa: "#5B4636",
  soft: "#8A7566",
  gold: "#C9A96E",
  white: "#FFFFFF",
  melon: "#F6C9A8",
  butter: "#FBEFC5",
  pink: "#F7A8C8",
  leaf: "#4E8B42",
};

export const INVOICE_FONT =
  '"Nunito","Quicksand","Varela Round",ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';

export const INVOICE_FOOTER =
  "Pre-order confirmation · Send to WhatsApp +971 56 492 0575 to confirm payment & delivery · Thank you for shopping with Melons & Cotton!";

export const UAE_EMIRATES = [
  "Abu Dhabi",
  "Dubai",
  "Sharjah",
  "Ajman",
  "Umm Al Quwain",
  "Ras Al Khaimah",
  "Fujairah",
] as const;

export interface InvoiceCustomer {
  name: string;
  phone: string;
  emirate: string;
  address: string;
}

export interface InvoiceLine {
  name: string;
  variant: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  group: "box" | "single" | "addon";
}

export interface InvoiceBoxInfo {
  tierName: string;
  emoji: string;
  itemCount: number;
  minItems: number;
  qualified: boolean;
  discountPct: number;
  discountAed: number;
  freebies: string;
  freeShip: boolean;
}

export interface InvoicePayload {
  customer: InvoiceCustomer;
  box: InvoiceBoxInfo | null;
  lines: InvoiceLine[];
  boxRaw: number;
  singlesTotal: number;
  addonsTotal: number;
  milesOff: number;
  delivery: number;
  shippingLabel: string;
  totalDue: number;
  logoSrc: string;
}

export interface InvoiceDocument extends InvoicePayload {
  orderRef: string;
  dateLabel: string;
  fileStem: string;
}

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeOrderRef(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)];
  }
  return "MC-" + y + m + d + "-" + code;
}

export function formatInvoiceDate(now = new Date()): string {
  return now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function invoiceFileName(orderRef: string): string {
  return "Melons-Cotton-Invoice-" + orderRef + ".png";
}

export function customerHasDetails(customer: InvoiceCustomer): boolean {
  return Boolean(
    customer.name.trim() ||
      customer.phone.trim() ||
      customer.emirate.trim() ||
      customer.address.trim(),
  );
}

export function buildInvoiceDocument(payload: InvoicePayload, now = new Date()): InvoiceDocument {
  const orderRef = makeOrderRef(now);
  return {
    ...payload,
    orderRef,
    dateLabel: formatInvoiceDate(now),
    fileStem: orderRef,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load the Melons & Cotton logo"));
    img.src = src;
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = current + " " + words[i];
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBrandLogo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  size: number,
) {
  const x = cx - size / 2;
  const y = cy - size / 2;
  ctx.save();
  roundRect(ctx, x - 8, y - 8, size + 16, size + 16, 28);
  ctx.fillStyle = INVOICE_COLORS.white;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INVOICE_COLORS.gold;
  ctx.stroke();
  roundRect(ctx, x, y, size, size, 22);
  ctx.clip();
  ctx.fillStyle = INVOICE_COLORS.pink;
  ctx.fillRect(x, y, size, size);
  ctx.drawImage(img, x, y, size, size);
  ctx.restore();
}

interface DrawCtx {
  ctx: CanvasRenderingContext2D;
  width: number;
  pad: number;
  contentW: number;
}

function measureInvoiceHeight(doc: InvoiceDocument, measure: CanvasRenderingContext2D): number {
  const width = 1080;
  const pad = 56;
  const contentW = width - pad * 2;
  let y = 48;

  y += 168; // logo
  y += 46; // title
  y += 32; // subtitle
  y += 28; // divider
  y += 78; // ref + date
  if (customerHasDetails(doc.customer)) {
    y += 20;
    measure.font = "800 18px " + INVOICE_FONT;
    const rows = customerRows(doc.customer);
    const wrappedH = rows.reduce((acc, [, value]) => acc + Math.max(1, wrapText(measure, value, contentW - 220).length) * 28, 0);
    y += 28 + wrappedH + 16 + 20;
  }
  y += 36; // items heading
  y += 36; // table header

  measure.font = "800 22px " + INVOICE_FONT;
  for (const line of doc.lines) {
    const nameLines = wrapText(measure, line.name, contentW - 360);
    measure.font = "700 18px " + INVOICE_FONT;
    const variantLines = wrapText(measure, line.variant, contentW - 360);
    y += 16 + nameLines.length * 26 + variantLines.length * 22 + 14;
    measure.font = "800 22px " + INVOICE_FONT;
  }

  if (doc.box) {
    y += 24;
    measure.font = "700 18px " + INVOICE_FONT;
    const freebieLines = wrapText(measure, "Freebies: " + doc.box.freebies, contentW - 48);
    y += 28 + 30 + (doc.box.qualified ? freebieLines.length * 24 : 24) + 28;
  }

  y += 24;
  if (doc.box) y += 32;
  if (doc.box && doc.box.discountAed > 0) y += 32;
  if (doc.addonsTotal > 0) y += 32;
  if (doc.singlesTotal > 0) y += 32;
  if (doc.box || doc.addonsTotal > 0 || doc.singlesTotal > 0) y += 32;
  if (doc.milesOff > 0) y += 32;
  y += 32; // delivery
  y += 88; // total due
  measure.font = "700 18px " + INVOICE_FONT;
  const footerLines = wrapText(measure, INVOICE_FOOTER, contentW - 24);
  y += 28 + footerLines.length * 24 + 48;
  return Math.ceil(y);
}

function customerRows(customer: InvoiceCustomer): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  if (customer.name.trim()) rows.push(["Name", customer.name.trim()]);
  if (customer.phone.trim()) rows.push(["WhatsApp / Phone", customer.phone.trim()]);
  if (customer.emirate.trim()) rows.push(["Emirate", customer.emirate.trim()]);
  if (customer.address.trim()) rows.push(["Address", customer.address.trim()]);
  return rows;
}

function drawInvoice(doc: InvoiceDocument, logo: HTMLImageElement, ctx: CanvasRenderingContext2D, height: number) {
  const d: DrawCtx = { ctx, width: 1080, pad: 56, contentW: 1080 - 112 };
  const { width, pad, contentW } = d;

  ctx.fillStyle = INVOICE_COLORS.cream;
  ctx.fillRect(0, 0, width, height);

  const headerGrad = ctx.createLinearGradient(0, 0, 0, 280);
  headerGrad.addColorStop(0, INVOICE_COLORS.sage);
  headerGrad.addColorStop(0.55, INVOICE_COLORS.cream);
  headerGrad.addColorStop(1, INVOICE_COLORS.blush);
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, width, 292);

  ctx.fillStyle = INVOICE_COLORS.gold;
  ctx.fillRect(0, 0, width, 10);
  ctx.fillRect(0, height - 10, width, 10);

  let y = 48;
  drawBrandLogo(ctx, logo, width / 2, y + 78, 148);
  y += 168;

  ctx.fillStyle = INVOICE_COLORS.cocoa;
  ctx.font = "900 40px " + INVOICE_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("MELONS & COTTON", width / 2, y);
  y += 36;

  ctx.fillStyle = INVOICE_COLORS.soft;
  ctx.font = "800 20px " + INVOICE_FONT;
  ctx.fillText("New Year Drop 2027 · UAE Pre-Order", width / 2, y);
  y += 22;

  ctx.strokeStyle = INVOICE_COLORS.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(width - pad, y);
  ctx.stroke();
  y += 28;

  roundRect(ctx, pad, y, contentW, 64, 16);
  ctx.fillStyle = INVOICE_COLORS.white;
  ctx.fill();
  ctx.strokeStyle = "rgba(91,70,54,.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = INVOICE_COLORS.soft;
  ctx.font = "800 14px " + INVOICE_FONT;
  ctx.fillText("ORDER REF", pad + 20, y + 24);
  ctx.fillText("DATE", width / 2 + 12, y + 24);
  ctx.fillStyle = INVOICE_COLORS.cocoa;
  ctx.font = "900 22px " + INVOICE_FONT;
  ctx.fillText(doc.orderRef, pad + 20, y + 50);
  ctx.fillText(doc.dateLabel, width / 2 + 12, y + 50);
  y += 84;

  if (customerHasDetails(doc.customer)) {
    const rows = customerRows(doc.customer);
    ctx.font = "700 18px " + INVOICE_FONT;
    const wrapped = rows.map(([label, value]) => ({
      label,
      lines: wrapText(ctx, value, contentW - 220),
    }));
    const boxH = 28 + wrapped.reduce((acc, row) => acc + Math.max(1, row.lines.length) * 28, 0) + 16;
    roundRect(ctx, pad, y, contentW, boxH, 16);
    ctx.fillStyle = INVOICE_COLORS.white;
    ctx.fill();
    ctx.strokeStyle = INVOICE_COLORS.blush;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = INVOICE_COLORS.cocoa;
    ctx.font = "900 16px " + INVOICE_FONT;
    ctx.fillText("CUSTOMER", pad + 20, y + 24);
    let cy = y + 50;
    wrapped.forEach((row) => {
      ctx.fillStyle = INVOICE_COLORS.soft;
      ctx.font = "800 16px " + INVOICE_FONT;
      ctx.fillText(row.label, pad + 20, cy);
      ctx.fillStyle = INVOICE_COLORS.cocoa;
      ctx.font = "800 18px " + INVOICE_FONT;
      row.lines.forEach((line, i) => {
        ctx.fillText(line, pad + 200, cy + i * 24);
      });
      cy += Math.max(1, row.lines.length) * 28;
    });
    y += boxH + 20;
  }

  ctx.textAlign = "left";
  ctx.fillStyle = INVOICE_COLORS.cocoa;
  ctx.font = "900 20px " + INVOICE_FONT;
  ctx.fillText("ITEMIZED ORDER", pad, y);
  y += 18;

  const colQty = width - pad - 300;
  const colUnit = width - pad - 190;
  const colTotal = width - pad - 8;

  ctx.fillStyle = INVOICE_COLORS.sage;
  roundRect(ctx, pad, y, contentW, 36, 10);
  ctx.fill();
  ctx.fillStyle = INVOICE_COLORS.cocoa;
  ctx.font = "900 14px " + INVOICE_FONT;
  ctx.fillText("ITEM", pad + 16, y + 24);
  ctx.textAlign = "right";
  ctx.fillText("QTY", colQty, y + 24);
  ctx.fillText("UNIT (AED)", colUnit, y + 24);
  ctx.fillText("TOTAL (AED)", colTotal, y + 24);
  y += 44;

  doc.lines.forEach((line, idx) => {
    ctx.font = "800 22px " + INVOICE_FONT;
    const nameLines = wrapText(ctx, line.name, contentW - 360);
    ctx.font = "700 18px " + INVOICE_FONT;
    const variantLines = wrapText(ctx, line.variant, contentW - 360);
    const rowH = 16 + nameLines.length * 26 + variantLines.length * 22 + 10;

    if (idx % 2 === 0) {
      ctx.fillStyle = "rgba(255,255,255,.72)";
      roundRect(ctx, pad, y, contentW, rowH, 10);
      ctx.fill();
    }

    ctx.textAlign = "left";
    ctx.fillStyle = INVOICE_COLORS.cocoa;
    ctx.font = "800 22px " + INVOICE_FONT;
    nameLines.forEach((text, i) => {
      ctx.fillText(text, pad + 16, y + 26 + i * 26);
    });
    ctx.fillStyle = INVOICE_COLORS.soft;
    ctx.font = "700 18px " + INVOICE_FONT;
    variantLines.forEach((text, i) => {
      ctx.fillText(text, pad + 16, y + 26 + nameLines.length * 26 + i * 22);
    });

    ctx.textAlign = "right";
    ctx.fillStyle = INVOICE_COLORS.cocoa;
    ctx.font = "800 20px " + INVOICE_FONT;
    const midY = y + rowH / 2 + 6;
    ctx.fillText(String(line.qty), colQty, midY);
    ctx.fillText(String(line.unitPrice), colUnit, midY);
    ctx.font = "900 20px " + INVOICE_FONT;
    ctx.fillText(String(line.lineTotal), colTotal, midY);
    y += rowH + 4;
  });

  if (doc.box) {
    y += 16;
    ctx.font = "700 18px " + INVOICE_FONT;
    const perkBits = [
      doc.box.qualified ? "Perks unlocked" : "Add " + Math.max(0, doc.box.minItems - doc.box.itemCount) + " more to unlock perks",
      doc.box.discountPct > 0 && doc.box.qualified ? doc.box.discountPct + "% OFF" : "",
      doc.box.freeShip && doc.box.qualified ? "FREE delivery" : "",
    ].filter(Boolean);
    const freebieLines = doc.box.qualified
      ? wrapText(ctx, "Freebies: " + doc.box.freebies, contentW - 48)
      : wrapText(ctx, "Freebies unlock when the box is complete.", contentW - 48);
    const boxH = 78 + freebieLines.length * 24;
    roundRect(ctx, pad, y, contentW, boxH, 16);
    ctx.fillStyle = INVOICE_COLORS.butter;
    ctx.fill();
    ctx.strokeStyle = INVOICE_COLORS.gold;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = INVOICE_COLORS.cocoa;
    ctx.font = "900 22px " + INVOICE_FONT;
    ctx.fillText(doc.box.emoji + "  " + doc.box.tierName + "  ·  " + doc.box.itemCount + " items", pad + 20, y + 32);
    ctx.font = "800 16px " + INVOICE_FONT;
    ctx.fillStyle = INVOICE_COLORS.soft;
    ctx.fillText(perkBits.join("  ·  "), pad + 20, y + 56);
    ctx.fillStyle = INVOICE_COLORS.cocoa;
    ctx.font = "700 18px " + INVOICE_FONT;
    freebieLines.forEach((line, i) => {
      ctx.fillText(line, pad + 20, y + 82 + i * 24);
    });
    y += boxH + 8;
  }

  y += 20;
  const totals: Array<[string, string, string]> = [];
  if (doc.box) totals.push([doc.box.emoji + " " + doc.box.tierName, doc.boxRaw + " AED", INVOICE_COLORS.cocoa]);
  if (doc.box && doc.box.discountAed > 0) {
    totals.push(["Queen " + doc.box.discountPct + "% off", "−" + doc.box.discountAed + " AED", INVOICE_COLORS.leaf]);
  }
  if (doc.addonsTotal > 0) totals.push(["Little Extras (Add-Ons)", doc.addonsTotal + " AED", INVOICE_COLORS.cocoa]);
  if (doc.singlesTotal > 0) totals.push(["Single items", doc.singlesTotal + " AED", INVOICE_COLORS.cocoa]);
  if (doc.box || doc.addonsTotal > 0 || doc.singlesTotal > 0) {
    const itemsSubtotal = (doc.box ? doc.boxRaw - doc.box.discountAed : 0) + doc.addonsTotal + doc.singlesTotal;
    totals.push(["Subtotal", itemsSubtotal + " AED", INVOICE_COLORS.cocoa]);
  }
  if (doc.milesOff > 0) totals.push(["Budol Miles (50 pts)", "−" + doc.milesOff + " AED", INVOICE_COLORS.leaf]);
  totals.push(["UAE Delivery · " + doc.shippingLabel, doc.delivery === 0 ? "FREE" : doc.delivery + " AED", INVOICE_COLORS.cocoa]);

  totals.forEach(([label, value, color]) => {
    ctx.textAlign = "left";
    ctx.fillStyle = color;
    ctx.font = "800 20px " + INVOICE_FONT;
    ctx.fillText(label, pad, y);
    ctx.textAlign = "right";
    ctx.fillText(value, width - pad, y);
    y += 32;
  });

  y += 8;
  roundRect(ctx, pad, y, contentW, 72, 18);
  ctx.fillStyle = INVOICE_COLORS.cocoa;
  ctx.fill();
  ctx.fillStyle = INVOICE_COLORS.cream;
  ctx.textAlign = "left";
  ctx.font = "900 24px " + INVOICE_FONT;
  ctx.fillText("Total Due (AED)", pad + 24, y + 46);
  ctx.textAlign = "right";
  ctx.font = "900 32px " + INVOICE_FONT;
  ctx.fillText(String(doc.totalDue), width - pad - 24, y + 48);
  y += 100;

  ctx.textAlign = "center";
  ctx.fillStyle = INVOICE_COLORS.soft;
  ctx.font = "700 18px " + INVOICE_FONT;
  const footerLines = wrapText(ctx, INVOICE_FOOTER, contentW - 24);
  footerLines.forEach((line, i) => {
    ctx.fillText(line, width / 2, y + i * 24);
  });
}

export async function renderInvoicePng(doc: InvoiceDocument): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const logo = await loadImage(doc.logoSrc);

  const measureCanvas = document.createElement("canvas");
  const measure = measureCanvas.getContext("2d");
  if (!measure) throw new Error("Canvas is not available");
  const height = measureInvoiceHeight(doc, measure);

  const maxSide = 4096;
  let scale = 2;
  if (height * scale > maxSide || 1080 * scale > maxSide) {
    scale = Math.max(1, Math.min(2, Math.floor((maxSide / Math.max(height, 1080)) * 10) / 10));
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(1080 * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  drawInvoice(doc, logo, ctx, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((next) => {
      if (next) resolve(next);
      else reject(new Error("Could not export the invoice PNG"));
    }, "image/png");
  });
  return blob;
}

export function triggerPngDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareInvoicePng(blob: Blob, filename: string): Promise<boolean> {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
    share?: (data: ShareData) => Promise<void>;
  };
  if (!nav.share || !nav.canShare || !nav.canShare({ files: [file] })) return false;
  try {
    await nav.share({ files: [file], title: filename, text: "Melons & Cotton invoice" });
    return true;
  } catch {
    return false;
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildPrintInvoiceHtml(doc: InvoiceDocument): string {
  const customer = customerHasDetails(doc.customer)
    ? `<section class="card">
        <h2>Customer</h2>
        ${customerRows(doc.customer)
          .map(([label, value]) => `<div class="row"><span>${escapeHtml(label)}</span><b>${escapeHtml(value)}</b></div>`)
          .join("")}
      </section>`
    : "";

  const lines = doc.lines
    .map(
      (line) => `<tr>
        <td><b>${escapeHtml(line.name)}</b><div class="muted">${escapeHtml(line.variant)}</div></td>
        <td class="num">${line.qty}</td>
        <td class="num">${line.unitPrice}</td>
        <td class="num">${line.lineTotal}</td>
      </tr>`,
    )
    .join("");

  const box = doc.box
    ? `<section class="card butter">
        <h2>${escapeHtml(doc.box.emoji + " " + doc.box.tierName)}</h2>
        <p>${doc.box.itemCount} items${doc.box.qualified ? " · Perks unlocked" : " · Perks not yet unlocked"}</p>
        ${doc.box.discountAed > 0 ? `<p>Discount: ${doc.box.discountPct}% OFF (−${doc.box.discountAed} AED)</p>` : ""}
        <p>${doc.box.qualified ? "Freebies: " + escapeHtml(doc.box.freebies) : "Freebies unlock when the box is complete."}</p>
        <p>Shipping: ${doc.box.qualified && doc.box.freeShip ? "FREE delivery with this box" : escapeHtml(doc.shippingLabel)}</p>
      </section>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Melons & Cotton Invoice ${escapeHtml(doc.orderRef)}</title>
  <style>
    @page { margin: 16mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Nunito, "Trebuchet MS", sans-serif; color: ${INVOICE_COLORS.cocoa}; background: ${INVOICE_COLORS.cream}; }
    .sheet { max-width: 800px; margin: 0 auto; padding: 28px; background: ${INVOICE_COLORS.cream}; }
    header { text-align: center; padding: 12px 0 18px; background: linear-gradient(180deg, ${INVOICE_COLORS.sage}, ${INVOICE_COLORS.cream} 70%, ${INVOICE_COLORS.blush}); border-radius: 18px; }
    img.logo { width: 120px; height: 120px; border-radius: 22px; object-fit: contain; border: 3px solid ${INVOICE_COLORS.gold}; background: ${INVOICE_COLORS.pink}; }
    h1 { margin: 10px 0 4px; font-size: 28px; letter-spacing: .04em; }
    .sub { color: ${INVOICE_COLORS.soft}; font-weight: 800; }
    .meta, .card { background: #fff; border: 2px solid rgba(91,70,54,.12); border-radius: 14px; padding: 12px 14px; margin-top: 14px; }
    .butter { background: ${INVOICE_COLORS.butter}; border-color: ${INVOICE_COLORS.gold}; }
    h2 { margin: 0 0 8px; font-size: 15px; }
    .row { display: flex; justify-content: space-between; gap: 12px; margin: 4px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 14px; }
    th { text-align: left; background: ${INVOICE_COLORS.sage}; padding: 8px; font-size: 12px; }
    td { padding: 8px; border-bottom: 1px dashed rgba(91,70,54,.16); vertical-align: top; }
    .num, th.num { text-align: right; white-space: nowrap; }
    .muted { color: ${INVOICE_COLORS.soft}; font-size: 12px; font-weight: 700; }
    .total { margin-top: 16px; background: ${INVOICE_COLORS.cocoa}; color: ${INVOICE_COLORS.cream}; border-radius: 14px; padding: 14px 16px; display: flex; justify-content: space-between; font-size: 22px; font-weight: 900; }
    footer { margin-top: 16px; text-align: center; color: ${INVOICE_COLORS.soft}; font-size: 12px; font-weight: 700; line-height: 1.45; }
    @media print { body { background: #fff; } .sheet { padding: 0; } }
  </style>
</head>
<body>
  <div class="sheet">
    <header>
      <img class="logo" src="${escapeHtml(doc.logoSrc)}" alt="Melons & Cotton logo" />
      <h1>MELONS &amp; COTTON</h1>
      <div class="sub">New Year Drop 2027 · UAE Pre-Order</div>
    </header>
    <section class="meta">
      <div class="row"><span>Order Ref</span><b>${escapeHtml(doc.orderRef)}</b></div>
      <div class="row"><span>Date</span><b>${escapeHtml(doc.dateLabel)}</b></div>
    </section>
    ${customer}
    <table>
      <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Unit (AED)</th><th class="num">Total (AED)</th></tr></thead>
      <tbody>${lines}</tbody>
    </table>
    ${box}
    <section class="card">
      ${doc.box ? `<div class="row"><span>${escapeHtml(doc.box.tierName)}</span><b>${doc.boxRaw} AED</b></div>` : ""}
      ${doc.box && doc.box.discountAed > 0 ? `<div class="row"><span>Queen ${doc.box.discountPct}% off</span><b>−${doc.box.discountAed} AED</b></div>` : ""}
      ${doc.addonsTotal > 0 ? `<div class="row"><span>Little Extras (Add-Ons)</span><b>${doc.addonsTotal} AED</b></div>` : ""}
      ${doc.singlesTotal > 0 ? `<div class="row"><span>Single items</span><b>${doc.singlesTotal} AED</b></div>` : ""}
      ${doc.box || doc.addonsTotal > 0 || doc.singlesTotal > 0 ? `<div class="row"><span>Subtotal</span><b>${(doc.box ? doc.boxRaw - doc.box.discountAed : 0) + doc.addonsTotal + doc.singlesTotal} AED</b></div>` : ""}
      ${doc.milesOff > 0 ? `<div class="row"><span>Budol Miles</span><b>−${doc.milesOff} AED</b></div>` : ""}
      <div class="row"><span>UAE Delivery · ${escapeHtml(doc.shippingLabel)}</span><b>${doc.delivery === 0 ? "FREE" : doc.delivery + " AED"}</b></div>
    </section>
    <div class="total"><span>Total Due (AED)</span><span>${doc.totalDue}</span></div>
    <footer>${escapeHtml(INVOICE_FOOTER)}</footer>
  </div>
</body>
</html>`;
}

function writeAndPrint(target: Window, html: string, afterPrint?: () => void) {
  target.document.open();
  target.document.write(html);
  target.document.close();
  const trigger = () => {
    target.focus();
    target.print();
    afterPrint?.();
  };
  const logo = target.document.querySelector("img.logo") as HTMLImageElement | null;
  if (logo && !logo.complete) {
    logo.onload = trigger;
    logo.onerror = trigger;
  } else {
    window.setTimeout(trigger, 250);
  }
}

export function printInvoice(doc: InvoiceDocument) {
  const html = buildPrintInvoiceHtml(doc);
  const popup = window.open("", "_blank", "width=900,height=1100");
  if (popup) {
    writeAndPrint(popup, html);
    return;
  }

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);
  const frameWin = frame.contentWindow;
  if (!frameWin) {
    frame.remove();
    window.print();
    return;
  }
  writeAndPrint(frameWin, html, () => {
    window.setTimeout(() => frame.remove(), 1500);
  });
}
