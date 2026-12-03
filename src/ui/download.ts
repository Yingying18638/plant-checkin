/** Safari can cancel a blob download whose URL is revoked before it starts, so revoking waits. */
const REVOKE_DELAY_MS = 30 * 1000;

export function downloadText(text: string, fileName: string, type = 'application/json'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
