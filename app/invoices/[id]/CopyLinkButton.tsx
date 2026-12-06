"use client";

import { useState } from "react";
import { copyLink } from "./copy-link";

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => void copyLink(navigator.clipboard, window.location.href).then((ok) => { if (ok) setCopied(true); })}
      >
        Copy link
      </button>
      {copied && <span role="status">Copied</span>}
    </>
  );
}
