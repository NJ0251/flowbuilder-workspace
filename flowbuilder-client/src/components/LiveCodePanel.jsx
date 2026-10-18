import  { useState } from 'react';
import JSZip from 'jszip'; // Re-adding JSZip for multi-route export

export default function LiveCodePanel({ siteData, activeRoute }) {
  const [isMinimized, setIsMinimized] = useState(true);

  // Helper to convert route strings to HTML filenames (/ -> index.html, /about -> about.html)
  const routeToFilename = (route) => {
    if (!route || route === '/') return 'index.html';
    return route.replace('/', '') + '.html';
  };

  const generateCodeString = (elements) => {
    let html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>${siteData.projectName}</title>\n  <style>\n    body { margin: 0; font-family: sans-serif; background-color: #ffffff; }\n    .canvas-container { position: relative; width: 100vw; height: 100vh; }\n  </style>\n</head>\n<body>\n  <div class="canvas-container">\n`;

    if (elements && elements.length > 0) {
      elements.forEach(el => {
        const tag = el.type === "heading" ? "h1" : (el.type === "paragraph" ? "p" : "button");
        const style = `position: absolute; left: ${el.x}px; top: ${el.y}px; color: ${el.color}; font-size: ${el.fontSize}px; margin: 0;`;
        
        if (el.linkUrl) {
          // Translates internal routes (/about) to linked HTML files (about.html)
          const parsedHref = el.linkUrl.startsWith('/') ? routeToFilename(el.linkUrl) : el.linkUrl;
          
          html += `    <a href="${parsedHref}" style="text-decoration: none;">\n`;
          if (el.type === 'button') html += `      <button style="${style} background-color: #333; color: white; border: 1px solid #555; padding: 6px 12px; border-radius: 4px; cursor: pointer;">${el.content}</button>\n`;
          else html += `      <${tag} style="${style} cursor: pointer;">${el.content}</${tag}>\n`;
          html += `    </a>\n`;
        } else {
          if (el.type === 'button') html += `    <button style="${style} background-color: #333; color: white; border: 1px solid #555; padding: 6px 12px; border-radius: 4px;">${el.content}</button>\n`;
          else html += `    <${tag} style="${style}">${el.content}</${tag}>\n`;
        }
      });
    }
    html += `  </div>\n</body>\n</html>`;
    return html;
  };

  // Preview active route only
  const activeCodePreview = generateCodeString(siteData.routes[activeRoute]);

  const copyToClipboard = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(activeCodePreview)
      .then(() => alert("📋 Active route code copied!"))
      .catch(err => console.error(err));
  };

  const downloadZip = (e) => {
    e.stopPropagation();
    const zip = new JSZip();
    
    // Loop over all created routes and package them
    Object.keys(siteData.routes).forEach((route) => {
      const fileName = routeToFilename(route);
      const htmlString = generateCodeString(siteData.routes[route]);
      zip.file(fileName, htmlString);
    });

    zip.generateAsync({ type: "blob" }).then((zipBlob) => {
      const downloadUrl = URL.createObjectURL(zipBlob);
      const hiddenLink = document.createElement('a');
      hiddenLink.href = downloadUrl;
      hiddenLink.download = `${siteData.projectName.replace(/\s+/g, '-').toLowerCase()}-routes.zip`;
      document.body.appendChild(hiddenLink);
      hiddenLink.click();
      document.body.removeChild(hiddenLink);
    });
  };

  return (
    <div className={`w-full bg-[#1e1e1e] border-t border-[#333] transition-[height] duration-300 ease-in-out shrink-0 flex flex-col ${isMinimized ? 'h-[40px]' : 'h-[300px]'}`}>
      <div className="h-[40px] bg-[#2a2a2a] px-[15px] flex justify-between items-center cursor-pointer shrink-0" onClick={() => setIsMinimized(!isMinimized)}>
        <span className="text-[12px] font-semibold tracking-wide text-[#ccc] uppercase">Live Code Export</span>
        <div className="flex gap-[12px] items-center">
          <button onClick={copyToClipboard} className="text-[#888] hover:text-white" title="Copy Route">📋</button>
          <button onClick={downloadZip} className="text-[#888] hover:text-white" title="Download ZIP">💾</button>
          <button className="text-[#888] ml-[5px] text-[10px]">{isMinimized ? "▲" : "▼"}</button>
        </div>
      </div>
      <div className="flex-1 p-[15px] font-mono text-[11px] overflow-auto bg-[#1a1a1a]">
        <pre><code className="text-green-400 whitespace-pre-wrap">{activeCodePreview}</code></pre>
      </div>
    </div>
  );
}