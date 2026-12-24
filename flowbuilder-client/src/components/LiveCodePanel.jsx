import { useEffect, useState } from "react";
import JSZip from "jszip";
import { generatePageHtml, getZipFilename, routeToFilename } from "../lib/exportHtml";

export default function LiveCodePanel({ siteData, activeRoute }) {
  const [isMinimized, setIsMinimized] = useState(true);
  const [copyStatus, setCopyStatus] = useState("");
  const activePageHtml = generatePageHtml(siteData, activeRoute);

  useEffect(() => {
    if (!copyStatus) return;
    const timer = setTimeout(() => setCopyStatus(""), 2000);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(activePageHtml).then(
      () => setCopyStatus("Copied"),
      () => setCopyStatus("Copy failed"),
    );
  };

  const downloadZip = async () => {
    const zip = new JSZip();
    for (const route of Object.keys(siteData.routes)) {
      zip.file(routeToFilename(route), generatePageHtml(siteData, route));
    }
    const url = URL.createObjectURL(await zip.generateAsync({ type: "blob" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = getZipFilename(siteData.projectName);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const iconButton = "flex h-7 w-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900";

  return (
    <section className="flex shrink-0 flex-col border-t border-slate-200">
      <div className="flex h-10 shrink-0 items-center justify-between pr-2 pl-3">
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          aria-expanded={!isMinimized}
          className="flex flex-1 cursor-pointer items-center gap-2 text-left text-xs font-semibold text-slate-900"
        >
          <i aria-hidden="true" className={`fa-solid ${isMinimized ? 'fa-chevron-right' : 'fa-chevron-down'} w-3 text-[10px] text-slate-400`}></i>
          Code
        </button>
        <span role="status" className="mr-1 text-xs text-slate-500">{copyStatus}</span>
        <button onClick={copyToClipboard} className={iconButton} title="Copy this page's HTML" aria-label="Copy this page's HTML">
          <i aria-hidden="true" className="fa-regular fa-copy text-xs"></i>
        </button>
        <button onClick={downloadZip} className={iconButton} title="Download ZIP" aria-label="Download ZIP">
          <i aria-hidden="true" className="fa-solid fa-download text-xs"></i>
        </button>
      </div>
      {!isMinimized && (
        <pre className="h-64 overflow-auto border-t border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-slate-700 select-text">
          <code>{activePageHtml}</code>
        </pre>
      )}
    </section>
  );
}
