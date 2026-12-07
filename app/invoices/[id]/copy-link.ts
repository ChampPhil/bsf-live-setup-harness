/**
 * Copy an address to the clipboard.
 *
 * clipboard: where to write; injectable for tests (pass navigator.clipboard in the browser).
 * href: the address to copy.
 * Returns true once copied, or false if the browser refused (for example NotAllowedError).
 */
export async function copyLink(clipboard: Pick<Clipboard, "writeText">, href: string): Promise<boolean> {
  try {
    await clipboard.writeText(href);
    return true;
  } catch {
    return false;
  }
}
