"use client";

import { useEffect, useState } from "react";
import { BLOCKED_MESSAGE, COPIED_MS, copyInvoiceNumber, selectElementText } from "./copy-number";

export function CopyNumberButton({ number, targetId }: { number: string; targetId: string }) {
  const [copied, setCopied] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  function onClick() {
    setBlocked(false);
    setCopied(false);
    void copyInvoiceNumber(number, navigator.clipboard as Clipboard | undefined, () => {
      selectElementText(document, targetId);
      setBlocked(true);
    }).then((result) => setCopied(result === "copied"));
  }

  return (
    <>
      <button type="button" onClick={onClick}>
        {copied ? "Copied" : "Copy number"}
      </button>
      {blocked && <p role="alert">{BLOCKED_MESSAGE}</p>}
    </>
  );
}
