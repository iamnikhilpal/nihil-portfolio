// src/components/PrintButton.tsx
"use client";

import React from "react";

const PrintButton = () => (
  <button
    type="button"
    onClick={() => window.print()}
    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors shadow-xs"
  >
    Download PDF
  </button>
);

export default PrintButton;
