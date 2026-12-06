// src/components/CopyEmailButton.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";

const EMAIL = "nihilpal@gmail.com";

const CopyEmailButton = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy email address:", EMAIL);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-zinc-800 text-white text-xs font-semibold hover:bg-zinc-700 border border-zinc-700 transition-colors"
    >
      {copied ? "✓ Copied" : "Copy Email"}
    </button>
  );
};

export default CopyEmailButton;
