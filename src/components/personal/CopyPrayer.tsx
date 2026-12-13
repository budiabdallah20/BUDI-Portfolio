"use client";

import { useState } from "react";

export default function CopyPrayer({ text, label, copied, select }: {
  text: string;
  label: string;
  copied: string;
  select: string;
}) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(copied);
    } catch {
      const prayer = document.getElementById("father-prayer-text");
      if (prayer) {
        const range = document.createRange();
        range.selectNodeContents(prayer);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setMessage(select);
    }
  }

  return (
    <div className="legacy-prayer-action">
      <button type="button" onClick={copy}>{label}</button>
      <p role="status">{message}</p>
    </div>
  );
}
