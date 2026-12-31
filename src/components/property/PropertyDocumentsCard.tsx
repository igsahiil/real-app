'use client';

import React, { useState } from 'react';
import { ExternalLink, Eye, FileText, X } from 'lucide-react';

interface PropertyDocumentItem {
  name: string;
  url: string;
}

export function PropertyDocumentsCard({ documents }: { documents: PropertyDocumentItem[] }) {
  const [previewDoc, setPreviewDoc] = useState<PropertyDocumentItem | null>(null);

  if (!documents || documents.length === 0) return null;

  return (
    <div>
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
        <FileText className="h-5 w-5 text-emerald-600" />
        Brochures &amp; Floor Plans (PDF)
      </h2>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {documents.map((doc, idx) => (
          <div
            key={`${doc.url}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200"
          >
            <button
              type="button"
              onClick={() => setPreviewDoc(doc)}
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
            >
              <FileText className="h-4 w-4 shrink-0 text-rose-500" />
              <span className="truncate">{doc.name}</span>
            </button>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDoc(doc)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-emerald-700"
                title="Preview PDF"
              >
                <Eye className="h-3 w-3" />
                <span>Preview</span>
              </button>
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                title="Open PDF in New Tab"
                aria-label={`Open ${doc.name} in new tab`}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Inline PDF Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-rose-500" />
                <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {previewDoc.name}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={previewDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open in New Tab</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  aria-label="Close PDF preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={previewDoc.url}
              title={previewDoc.name}
              className="h-full w-full flex-1 border-0 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
