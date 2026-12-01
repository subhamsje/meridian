"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, FileText, Code2, Table, Check, Loader2 } from "lucide-react";

interface ExportActionMenuProps {
  investigationId: string;
  companyName: string;
  apiBaseUrl?: string;
}

export default function ExportActionMenu({
  investigationId,
  companyName,
  apiBaseUrl = "http://127.0.0.1:8000"
}: ExportActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleDownload = async (format: "xlsx" | "json" | "csv" | "jsonld") => {
    setDownloading(format);
    try {
      let endpoint = "";
      let filename = "";

      if (format === "xlsx") {
        endpoint = `${apiBaseUrl}/api/v1/investigations/${investigationId}/export/xlsx`;
        filename = `${companyName.replace(/\s+/g, "_")}_Financial_Model.xlsx`;
      } else if (format === "json") {
        endpoint = `${apiBaseUrl}/api/v1/investigations/${investigationId}/export/json`;
        filename = `${companyName.replace(/\s+/g, "_")}_Provenance_Ledger.json`;
      } else if (format === "csv") {
        endpoint = `${apiBaseUrl}/api/v1/investigations/${investigationId}/export/csv`;
        filename = `${companyName.replace(/\s+/g, "_")}_Metrics_Tables.csv`;
      } else if (format === "jsonld") {
        endpoint = `${apiBaseUrl}/api/v1/investigations/${investigationId}/export/jsonld`;
        filename = `${companyName.replace(/\s+/g, "_")}_Schema_Metadata.jsonld`;
      }

      const res = await fetch(endpoint);
      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      console.error(e);
      alert("Failed to download export file. Please verify backend connection.");
    } finally {
      setDownloading(null);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <button aria-label="Action button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Export dossier formats"
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700/80 rounded-md text-xs font-medium transition shadow-sm"
      >
        <Download className="w-3.5 h-3.5 text-zinc-400" />
        <span>Export Dossier</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-zinc-950 border border-zinc-800 rounded-lg shadow-2xl py-1 z-50 text-xs text-zinc-200">
          <div className="px-3 py-1.5 border-b border-zinc-800 text-xs uppercase font-semibold text-zinc-500 tracking-wider">
            Enterprise Export Formats
          </div>

          <button aria-label="Action button"
            onClick={() => handleDownload("xlsx")}
            disabled={downloading !== null}
            aria-label="Export Financial Model in Excel XLSX format"
            className="w-full text-left px-3 py-2 hover:bg-zinc-900 flex items-center justify-between transition"
          >
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-sage-light" />
              <div>
                <div className="font-medium">Financial Model (.xlsx)</div>
                <div className="text-xs text-zinc-500">6-Tab Model with Live Formulas</div>
              </div>
            </div>
            {downloading === "xlsx" && <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />}
          </button>

          <button aria-label="Action button"
            onClick={() => handleDownload("json")}
            disabled={downloading !== null}
            aria-label="Export Cryptographic Ledger in JSON format"
            className="w-full text-left px-3 py-2 hover:bg-zinc-900 flex items-center justify-between transition"
          >
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-indigo-400" />
              <div>
                <div className="font-medium">Cryptographic Ledger (.json)</div>
                <div className="text-xs text-zinc-500">Complete DAG, Provenance & SHA-256</div>
              </div>
            </div>
            {downloading === "json" && <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />}
          </button>

          <button aria-label="Action button"
            onClick={() => handleDownload("csv")}
            disabled={downloading !== null}
            aria-label="Export Tabular Data in CSV format"
            className="w-full text-left px-3 py-2 hover:bg-zinc-900 flex items-center justify-between transition"
          >
            <div className="flex items-center gap-2">
              <Table className="w-4 h-4 text-amber-400" />
              <div>
                <div className="font-medium">Tabular Data (.csv)</div>
                <div className="text-xs text-zinc-500">Verified Claims & Financial Ratios</div>
              </div>
            </div>
            {downloading === "csv" && <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />}
          </button>

          <button aria-label="Action button"
            onClick={() => handleDownload("jsonld")}
            disabled={downloading !== null}
            aria-label="Export Semantic Graph in JSON-LD format"
            className="w-full text-left px-3 py-2 hover:bg-zinc-900 flex items-center justify-between transition"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <div>
                <div className="font-medium">Semantic Graph (.jsonld)</div>
                <div className="text-xs text-zinc-500">schema.org/FinancialProduct</div>
              </div>
            </div>
            {downloading === "jsonld" && <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />}
          </button>
        </div>
      )}
    </div>
  );
}
