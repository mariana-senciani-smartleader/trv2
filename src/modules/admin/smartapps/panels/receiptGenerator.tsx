import type { BillingEntry } from '../data';

/* Generates and triggers download of a receipt PDF for a billing entry.
   @react-pdf/renderer and the Receipt document are loaded lazily so the
   ~180kb dependency only enters the bundle when a user actually clicks
   a receipt link — not on every page load. */
export async function downloadReceipt(entry: BillingEntry): Promise<void> {
  const [{ pdf }, { Receipt }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('./Receipt'),
  ]);

  const blob = await pdf(<Receipt entry={entry} />).toBlob();
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `smartleader-recibo-${entry.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  /* Revoke after the browser has picked up the blob */
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
