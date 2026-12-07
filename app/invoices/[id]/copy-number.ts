export const COPIED_MS = 2000;
export const BLOCKED_MESSAGE = "Clipboard blocked. The number is selected; press Ctrl+C to copy it.";

type SelectionLike = { removeAllRanges(): void; addRange(range: RangeLike): void };
type RangeLike = { selectNodeContents(node: NonNullable<unknown>): void };
type DocLike = {
  getElementById(id: string): object | null;
  createRange(): RangeLike;
  getSelection(): SelectionLike | null;
};

/** Selects the text inside the element with the given id, so the user can press Ctrl+C. */
export function selectElementText(doc: DocLike, id: string): void {
  const el = doc.getElementById(id);
  const selection = doc.getSelection();
  if (el === null || selection === null) return;
  const range = doc.createRange();
  range.selectNodeContents(el);
  selection.removeAllRanges();
  selection.addRange(range);
}

export async function copyInvoiceNumber(
  number: string,
  clipboard: { writeText(text: string): Promise<void> } | undefined,
  onBlocked: () => void,
): Promise<"copied" | "blocked"> {
  try {
    if (clipboard === undefined) throw new Error("no clipboard");
    await clipboard.writeText(number);
    return "copied";
  } catch {
    onBlocked();
    return "blocked";
  }
}
