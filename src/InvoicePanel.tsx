import { useState } from "react";
import type { CSSProperties } from "react";
import {
  UAE_EMIRATES,
  buildInvoiceDocument,
  invoiceFileName,
  printInvoice,
  renderInvoicePng,
  shareInvoicePng,
  triggerPngDownload,
  type InvoiceCustomer,
  type InvoicePayload,
} from "./invoice";

const FONT =
  '"Nunito","Quicksand","Varela Round",ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';

const C = {
  cream: "#FBF7F0",
  gold: "#C9A96E",
  ink: "#5B4636",
  soft: "#8A7566",
  honey: "#CFE8C4",
  melon: "#F6C9A8",
  white: "#FFFFFF",
  blush: "#F9DDE0",
};

export function InvoiceCustomerForm(props: {
  customer: InvoiceCustomer;
  onChange: (next: InvoiceCustomer) => void;
}) {
  const field: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    background: C.white,
    color: C.ink,
    border: "2px solid " + C.honey,
    borderRadius: 12,
    padding: "8px 10px",
    fontFamily: FONT,
    fontWeight: 800,
    fontSize: 12,
  };
  const customer = props.customer;
  return (
    <div style={{ background: C.cream, borderRadius: 14, padding: "8px 10px", marginTop: 10 }}>
      <div style={{ fontSize: 11, fontWeight: 900, marginBottom: 6 }}>Customer details for your invoice (optional)</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6 }}>
        <input
          value={customer.name}
          onChange={(e) => props.onChange({ ...customer, name: e.target.value })}
          placeholder="Name"
          autoComplete="name"
          style={field}
        />
        <input
          value={customer.phone}
          onChange={(e) => props.onChange({ ...customer, phone: e.target.value })}
          placeholder="WhatsApp / Phone"
          autoComplete="tel"
          inputMode="tel"
          style={field}
        />
        <select
          value={customer.emirate}
          onChange={(e) => props.onChange({ ...customer, emirate: e.target.value })}
          aria-label="Emirate"
          style={field}
        >
          <option value="">Emirate</option>
          {UAE_EMIRATES.map((emirate) => (
            <option key={emirate} value={emirate}>
              {emirate}
            </option>
          ))}
        </select>
        <input
          value={customer.address}
          onChange={(e) => props.onChange({ ...customer, address: e.target.value })}
          placeholder="Address / area"
          autoComplete="street-address"
          style={field}
        />
      </div>
    </div>
  );
}

export function InvoiceActions(props: {
  canCheckout: boolean;
  payload: InvoicePayload;
  customer: InvoiceCustomer;
  btn: (bg: string, extra?: CSSProperties) => CSSProperties;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState("");
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);

  function currentDoc() {
    return buildInvoiceDocument({ ...props.payload, customer: props.customer });
  }

  async function onDownload() {
    if (!props.canCheckout || busy) return;
    setBusy(true);
    setError("");
    try {
      const doc = currentDoc();
      const blob = await renderInvoicePng(doc);
      const filename = invoiceFileName(doc.orderRef);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      const url = URL.createObjectURL(blob);
      setPreviewBlob(blob);
      setPreviewName(filename);
      setPreviewUrl(url);
      triggerPngDownload(blob, filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the invoice image");
    } finally {
      setBusy(false);
    }
  }

  function onPrint() {
    if (!props.canCheckout) return;
    printInvoice(currentDoc());
  }

  async function onShare() {
    if (!previewBlob || !previewName) return;
    await shareInvoicePng(previewBlob, previewName);
  }

  function closePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewBlob(null);
    setPreviewName("");
  }

  return (
    <div style={{ marginTop: 8 }}>
      <button
        type="button"
        className="mc-btn"
        disabled={!props.canCheckout || busy}
        onClick={() => void onDownload()}
        style={props.btn(props.canCheckout ? C.blush : C.cream, {
          width: "100%",
          fontSize: 14,
          padding: "12px 16px",
          opacity: props.canCheckout ? 1 : 0.55,
          cursor: props.canCheckout ? "pointer" : "not-allowed",
        })}
      >
        {busy ? "Preparing invoice…" : "Download Invoice"}
      </button>
      <button
        type="button"
        disabled={!props.canCheckout}
        onClick={onPrint}
        style={{
          display: "block",
          width: "100%",
          marginTop: 6,
          background: "none",
          border: "none",
          color: props.canCheckout ? C.ink : C.soft,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 12,
          textDecoration: "underline",
          cursor: props.canCheckout ? "pointer" : "not-allowed",
          opacity: props.canCheckout ? 1 : 0.55,
        }}
      >
        Print / Save PDF
      </button>
      {error ? (
        <div style={{ fontSize: 11, color: "#9C3B28", fontWeight: 800, textAlign: "center", marginTop: 6 }}>{error}</div>
      ) : null}

      {previewUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Invoice preview"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(91,70,54,.55)",
            zIndex: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 12,
          }}
        >
          <div
            style={{
              width: "min(420px, 100%)",
              maxHeight: "92vh",
              overflow: "auto",
              background: C.cream,
              borderRadius: 22,
              border: "3px solid " + C.white,
              padding: 12,
              boxShadow: "0 12px 36px rgba(91,70,54,.24)",
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 4 }}>Your Melons & Cotton invoice</div>
            <div style={{ fontSize: 11, color: C.soft, fontWeight: 700, marginBottom: 8 }}>
              Saved as {previewName}. On iPhone or Android, long-press the image to save to Photos or share on WhatsApp.
            </div>
            <img
              src={previewUrl}
              alt="Melons & Cotton invoice"
              style={{ width: "100%", height: "auto", borderRadius: 12, display: "block", background: C.white }}
            />
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button
                type="button"
                className="mc-btn"
                onClick={() => previewBlob && triggerPngDownload(previewBlob, previewName)}
                style={props.btn(C.melon, { flex: 1, padding: "8px 10px", fontSize: 12 })}
              >
                Download PNG
              </button>
              <button
                type="button"
                className="mc-btn"
                onClick={() => void onShare()}
                style={props.btn(C.honey, { flex: 1, padding: "8px 10px", fontSize: 12 })}
              >
                Share
              </button>
            </div>
            <button
              type="button"
              className="mc-btn"
              onClick={closePreview}
              style={props.btn(C.white, { width: "100%", marginTop: 8, padding: "8px 10px", fontSize: 12 })}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
