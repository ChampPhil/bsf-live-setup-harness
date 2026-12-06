/**
 * Copy a web address to the clipboard.
 *
 * clipboard: where to write; injectable so tests need no browser.
 * href: the address to copy.
 * Returns true once copied, false if the browser refused the write.
 */
export async function copyLink(clipboard: Pick<Clipboard, "writeText">, href: string): Promise<boolean> {
  try {
    await clipboard.writeText(href);
    return true;
  } catch {
    return false;
  }
}
