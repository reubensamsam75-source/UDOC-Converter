// Robust client-side format parsing and generation utilities
import * as pdfjsLib from "pdfjs-dist";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

/**
 * Parses CSV string into JSON array
 */
export function csvToJSON(csv: string): string {
  const lines = csv.split(/\r?\n/).filter(line => line.trim() !== "");
  if (lines.length === 0) return "[]";

  const headers = parseCSVLine(lines[0]);
  const result = [];

  for (let i = 1; i < lines.length; i++) {
    const obj: Record<string, string> = {};
    const currentline = parseCSVLine(lines[i]);

    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = currentline[j] || "";
    }
    result.push(obj);
  }

  return JSON.stringify(result, null, 2);
}

// Helper to parse a single CSV line respecting quotes
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result.map(s => s.replace(/^"|"$/g, "").trim());
}

/**
 * Converts JSON array/object into CSV
 */
export function jsonToCSV(jsonStr: string): string {
  try {
    const data = JSON.parse(jsonStr);
    const arr = Array.isArray(data) ? data : [data];
    if (arr.length === 0) return "";

    const headers = Object.keys(arr[0]);
    const csvRows = [];

    // Header row
    csvRows.push(headers.join(","));

    // Data rows
    for (const row of arr) {
      const values = headers.map(header => {
        const val = row[header] === undefined || row[header] === null ? "" : String(row[header]);
        const escaped = val.replace(/"/g, '\\"');
        return escaped.includes(",") || escaped.includes("\n") || escaped.includes('"') ? `"${escaped}"` : escaped;
      });
      csvRows.push(values.join(","));
    }

    return csvRows.join("\n");
  } catch (err: any) {
    throw new Error("Invalid JSON: " + err.message);
  }
}

/**
 * Converts JSON to XML
 */
export function jsonToXML(jsonStr: string): string {
  try {
    const data = JSON.parse(jsonStr);
    
    function buildXML(obj: any, rootName = "root"): string {
      let xml = "";
      if (Array.isArray(obj)) {
        obj.forEach(item => {
          xml += `<item>${buildXML(item, "")}</item>`;
        });
      } else if (typeof obj === "object" && obj !== null) {
        for (const key in obj) {
          if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");
            const val = obj[key];
            if (Array.isArray(val)) {
              val.forEach(item => {
                xml += `<${safeKey}>${buildXML(item, "")}</${safeKey}>`;
              });
            } else {
              xml += `<${safeKey}>${buildXML(val, "")}</${safeKey}>`;
            }
          }
        }
      } else {
        xml += escapeXml(String(obj));
      }
      
      return rootName ? `<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}>\n${xml}\n</${rootName}>` : xml;
    }

    return buildXML(data);
  } catch (err: any) {
    throw new Error("Invalid JSON: " + err.message);
  }
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}

/**
 * Simplified XML to JSON parsing
 */
export function xmlToJSON(xmlStr: string): string {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlStr, "application/xml");
    
    const parserError = xmlDoc.getElementsByTagName("parsererror");
    if (parserError.length > 0) {
      throw new Error(parserError[0].textContent || "XML Parsing Error");
    }

    function xmlToObj(node: Node): any {
      const obj: any = {};
      
      if (node.nodeType === 1) { // element
        const element = node as Element;
        if (element.attributes.length > 0) {
          obj["_attributes"] = {};
          for (let i = 0; i < element.attributes.length; i++) {
            const attr = element.attributes[i];
            obj["_attributes"][attr.nodeName] = attr.nodeValue;
          }
        }
      } else if (node.nodeType === 3) { // text
        return node.nodeValue?.trim();
      }

      if (node.hasChildNodes()) {
        for (let i = 0; i < node.childNodes.length; i++) {
          const child = node.childNodes[i];
          const nodeName = child.nodeName;

          if (child.nodeType === 3) {
            const text = child.nodeValue?.trim();
            if (text) return text;
          } else {
            const childObj = xmlToObj(child);
            if (obj[nodeName] === undefined) {
              obj[nodeName] = childObj;
            } else {
              if (!Array.isArray(obj[nodeName])) {
                obj[nodeName] = [obj[nodeName]];
              }
              obj[nodeName].push(childObj);
            }
          }
        }
      }
      return obj;
    }

    const rootNode = xmlDoc.documentElement;
    const result: Record<string, any> = {};
    result[rootNode.nodeName] = xmlToObj(rootNode);

    return JSON.stringify(result, null, 2);
  } catch (err: any) {
    throw new Error("Invalid XML: " + err.message);
  }
}

/**
 * Converts JSON to YAML format
 */
export function jsonToYAML(jsonStr: string): string {
  try {
    const data = JSON.parse(jsonStr);

    function buildYAML(obj: any, indent = 0): string {
      const spacing = "  ".repeat(indent);
      let yaml = "";

      if (Array.isArray(obj)) {
        if (obj.length === 0) return "[]\n";
        obj.forEach(item => {
          if (typeof item === "object" && item !== null) {
            const itemYaml = buildYAML(item, indent + 1);
            const trimmedItemYaml = itemYaml.trimStart();
            yaml += `${spacing}- ${trimmedItemYaml}`;
          } else {
            yaml += `${spacing}- ${String(item)}\n`;
          }
        });
      } else if (typeof obj === "object" && obj !== null) {
        const keys = Object.keys(obj);
        if (keys.length === 0) return "{}\n";
        keys.forEach(key => {
          const val = obj[key];
          const safeKey = key.includes(" ") ? `"${key}"` : key;
          if (typeof val === "object" && val !== null) {
            yaml += `${spacing}${safeKey}:\n${buildYAML(val, indent + 1)}`;
          } else {
            const strVal = String(val);
            const formattedVal = strVal.includes("\n") || strVal.includes(":") || strVal.startsWith(" ")
              ? `|\n${"  ".repeat(indent + 1)}${strVal.replace(/\n/g, "\n" + "  ".repeat(indent + 1))}`
              : strVal;
            yaml += `${spacing}${safeKey}: ${formattedVal}\n`;
          }
        });
      } else {
        yaml += `${spacing}${String(obj)}\n`;
      }

      return yaml;
    }

    return buildYAML(data);
  } catch (err: any) {
    throw new Error("Invalid JSON for YAML output: " + err.message);
  }
}

/**
 * Simple YAML parser to JSON
 */
export function yamlToJSON(yamlStr: string): string {
  try {
    const lines = yamlStr.split("\n");
    const result: any = {};
    const stack: { indent: number; obj: any; key?: string }[] = [{ indent: -1, obj: result }];

    for (let line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      // Calculate indentation level
      const indent = line.search(/\S/);

      // Handle arrays versus key-value pairs
      if (trimmed.startsWith("-")) {
        const value = trimmed.slice(1).trim();
        const parent = findParent(indent, stack);
        
        if (!Array.isArray(parent.obj)) {
          // If parent is currently an empty object, turn it into an array
          // or create an array key
          if (parent.key) {
            const keysParent = findParentForKeys(indent, stack);
            if (!Array.isArray(keysParent.obj[parent.key])) {
              keysParent.obj[parent.key] = [];
            }
            keysParent.obj[parent.key].push(value);
          } else {
            // Root array
            // Convert result to array later or handle here
          }
        }
        continue;
      }

      const colonIdx = trimmed.indexOf(":");
      if (colonIdx !== -1) {
        const key = trimmed.slice(0, colonIdx).trim().replace(/^"|"$/g, "");
        const value = trimmed.slice(colonIdx + 1).trim();

        const parent = findParent(indent, stack);
        
        if (value === "" || value === "|") {
          // Object or text block nested
          parent.obj[key] = {};
          stack.push({ indent, obj: parent.obj[key], key });
        } else {
          // Plain value
          let parsedVal: any = value;
          if (value.toLowerCase() === "true") parsedVal = true;
          else if (value.toLowerCase() === "false") parsedVal = false;
          else if (!isNaN(Number(value)) && value !== "") parsedVal = Number(value);
          
          parent.obj[key] = parsedVal;
        }
      }
    }

    function findParent(indent: number, stack: any[]): any {
      while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
        stack.pop();
      }
      return stack[stack.length - 1];
    }

    function findParentForKeys(indent: number, stack: any[]): any {
      let idx = stack.length - 1;
      while (idx > 0 && stack[idx].indent >= indent) {
        idx--;
      }
      return stack[idx];
    }

    return JSON.stringify(result, null, 2);
  } catch (err: any) {
    throw new Error("Simple YAML Parser failed: " + err.message);
  }
}

/**
 * Simple Markdown to HTML Parser
 */
export function markdownToHTML(markdown: string): string {
  let html = markdown;

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold font-display text-gray-900 mt-4 mb-2">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold font-display text-gray-900 mt-6 mb-3 border-b border-gray-100 pb-1">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold font-display text-gray-900 mt-8 mb-4">$1</h1>');

  // Bold / Italics
  html = html.replace(/\*\*(.*)\*\*/gim, '<strong class="font-bold text-gray-900">$1</strong>');
  html = html.replace(/\*(.*)\*/gim, '<em class="italic">$1</em>');

  // Blockquotes
  html = html.replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-amber-500 pl-4 py-1 my-4 bg-amber-50/50 text-gray-700 italic">$1</blockquote>');

  // Bullet Lists
  html = html.replace(/^\s*-\s+(.*$)/gim, '<li class="list-disc ml-6 text-gray-700 my-1">$1</li>');
  html = html.replace(/^\s*\*\s+(.*$)/gim, '<li class="list-disc ml-6 text-gray-700 my-1">$1</li>');

  // Inline Code
  html = html.replace(/`(.*?)`/gim, '<code class="font-mono text-xs bg-gray-100 text-pink-600 px-1.5 py-0.5 rounded">$1</code>');

  // Code Blocks
  html = html.replace(/```([\s\S]*?)```/gim, '<pre class="font-mono text-xs bg-gray-950 text-gray-100 p-4 rounded-lg overflow-x-auto my-4 shadow-sm border border-gray-800">$1</pre>');

  // Links
  html = html.replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank" class="text-blue-600 hover:underline">$1</a>');

  // Paragraphs (surround non-tags with p tags)
  const lines = html.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line && !line.startsWith("<h") && !line.startsWith("<li") && !line.startsWith("<ul") && !line.startsWith("<ol") && !line.startsWith("<blockquote") && !line.startsWith("<pre") && !line.startsWith("<code") && !line.startsWith("</pre>") && !line.startsWith("<a")) {
      lines[i] = `<p class="text-gray-700 leading-relaxed my-3">${lines[i]}</p>`;
    }
  }
  html = lines.join("\n");

  return html;
}

/**
 * Simple HTML to Markdown Parser
 */
export function htmlToMarkdown(html: string): string {
  let md = html;

  // Headers
  md = md.replace(/<h1.*?>([\s\S]*?)<\/h1>/gi, "\n# $1\n");
  md = md.replace(/<h2.*?>([\s\S]*?)<\/h2>/gi, "\n## $1\n");
  md = md.replace(/<h3.*?>([\s\S]*?)<\/h3>/gi, "\n### $1\n");

  // Bold / Italics
  md = md.replace(/<strong.*?>([\s\S]*?)<\/strong>/gi, "**$1**");
  md = md.replace(/<b.*?>([\s\S]*?)<\/b>/gi, "**$1**");
  md = md.replace(/<em.*?>([\s\S]*?)<\/em>/gi, "*$1*");
  md = md.replace(/<i.*?>([\s\S]*?)<\/i>/gi, "*$1*");

  // Code Block & Pre
  md = md.replace(/<pre.*?>([\s\S]*?)<\/pre>/gi, "\n```\n$1\n```\n");
  md = md.replace(/<code.*?>([\s\S]*?)<\/code>/gi, "`$1`");

  // Blockquotes
  md = md.replace(/<blockquote.*?>([\s\S]*?)<\/blockquote>/gi, "\n> $1\n");

  // List items
  md = md.replace(/<li.*?>([\s\S]*?)<\/li>/gi, "- $1\n");
  md = md.replace(/<ul.*?>([\s\S]*?)<\/ul>/gi, "\n$1\n");
  md = md.replace(/<ol.*?>([\s\S]*?)<\/ol>/gi, "\n$1\n");

  // Links
  md = md.replace(/<a href="(.*?)".*?>([\s\S]*?)<\/a>/gi, "[$2]($1)");

  // Paragraphs & Breaks
  md = md.replace(/<p.*?>([\s\S]*?)<\/p>/gi, "\n$1\n");
  md = md.replace(/<br\s*\/?>/gi, "\n");

  // Strip remaining HTML tags
  md = md.replace(/<[^>]+>/g, "");

  // Collapse multiple blank lines
  md = md.replace(/\n{3,}/g, "\n\n");

  return md.trim();
}

/**
 * Converts CSV data to an HTML Table
 */
export function csvToHTMLTable(csv: string): string {
  const lines = csv.split(/\r?\n/).filter(line => line.trim() !== "");
  if (lines.length === 0) return "<p>No data</p>";

  let html = '<div class="overflow-x-auto border border-gray-200 rounded-lg shadow-sm"><table class="w-full text-sm text-left border-collapse bg-white">';
  
  // Headers
  const headers = parseCSVLine(lines[0]);
  html += '<thead class="bg-gray-50 border-b border-gray-200 font-medium text-gray-700"><tr>';
  headers.forEach(header => {
    html += `<th class="px-4 py-2.5">${escapeXml(header)}</th>`;
  });
  html += "</tr></thead><tbody>";

  // Rows
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVLine(lines[i]);
    html += `<tr class="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">`;
    headers.forEach((_, colIdx) => {
      html += `<td class="px-4 py-2 text-gray-600 font-mono text-xs">${escapeXml(cells[colIdx] || "")}</td>`;
    });
    html += "</tr>";
  }

  html += "</tbody></table></div>";
  return html;
}

/**
 * High-speed client-side image conversion using browser canvas.
 * Supports converting PNG, JPG, WebP, SVG into any target format.
 */
export function convertImage(
  base64Data: string,
  inputMimeType: string,
  targetFormat: string
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = `data:${inputMimeType};base64,${base64Data}`;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not create canvas 2D context."));
        return;
      }

      // If target is JPEG/JPG, draw white background (JPEG doesn't support transparency)
      const targetMimeType = `image/${targetFormat === "jpg" ? "jpeg" : targetFormat}`;
      if (targetFormat === "jpg" || targetFormat === "jpeg") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(img, 0, 0);

      try {
        const outDataUrl = canvas.toDataURL(targetMimeType, 0.92);
        const outBase64 = outDataUrl.split(",")[1];
        resolve({
          dataUrl: outDataUrl,
          base64: outBase64,
          mimeType: targetMimeType,
        });
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = (err) => {
      reject(new Error("Failed to load source image for canvas conversion."));
    };
  });
}

/**
 * High-resolution PDF to PNG/JPG image or ZIP archive conversion.
 */
export async function convertPdfToImagesOrZip(
  pdfBase64: string,
  targetFormat: string,
  fileName: string
): Promise<{ dataUrl: string; content: string; name: string; mimeType: string }> {
  const binaryString = atob(pdfBase64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const pdf = await pdfjsLib.getDocument({ data: bytes.buffer }).promise;
  const numPages = pdf.numPages;

  if (numPages === 1 && targetFormat !== "zip") {
    // Single page output direct image
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 4 }); // High-res 4x scale
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) throw new Error("Could not initialize 2D context");

    if (targetFormat === "jpg" || targetFormat === "jpeg") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    await page.render({ canvasContext: ctx, viewport }).promise;

    const mime = targetFormat === "jpg" || targetFormat === "jpeg" ? "image/jpeg" : "image/png";
    const dataUrl = canvas.toDataURL(mime, 0.95);
    const cleanName = `${fileName.replace(/\.pdf$/i, "")}_page1.${targetFormat}`;

    return {
      dataUrl,
      content: `[High-Resolution PDF Page 1 Converted to ${targetFormat.toUpperCase()}]`,
      name: cleanName,
      mimeType: mime,
    };
  } else {
    // Multi-page PDF or ZIP requested: package pages into ZIP
    const zip = new JSZip();

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 4 }); // High-res 4x scale
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        if (targetFormat === "jpg" || targetFormat === "jpeg") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        await page.render({ canvasContext: ctx, viewport }).promise;
        const mime = targetFormat === "jpg" || targetFormat === "jpeg" ? "image/jpeg" : "image/png";
        const imgData = canvas.toDataURL(mime, 0.95);
        const base64Data = imgData.split(",")[1];
        zip.file(`page_${i}_highres.${targetFormat === "zip" ? "png" : targetFormat}`, base64Data, { base64: true });
      }
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const dataUrl = URL.createObjectURL(zipBlob);
    const cleanName = `${fileName.replace(/\.pdf$/i, "")}_pages_highres.zip`;

    return {
      dataUrl,
      content: `[ZIP Archive containing ${numPages} high-resolution page image(s)]`,
      name: cleanName,
      mimeType: "application/zip",
    };
  }
}

export interface ImageToPdfOptions {
  pageSize?: "fit" | "a4-portrait" | "a4-landscape" | "letter";
  margin?: number; // margin in points (e.g. 0, 15, 30)
  fileName?: string;
}

export interface ImageItemForPdf {
  base64: string;
  type: string;
  name: string;
}

// Helper to load HTMLImageElement asynchronously
function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image for PDF embedding"));
    img.src = src;
  });
}

// Helper to extract PNG uint8 array from any image base64
async function imageBase64ToPngBytes(base64: string, mimeType: string): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const dataUrl = `data:${mimeType || "image/png"};base64,${base64}`;
  const img = await loadImageElement(dataUrl);
  const canvas = document.createElement("canvas");
  const width = img.naturalWidth || img.width || 800;
  const height = img.naturalHeight || img.height || 600;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize canvas context for image to PDF conversion");
  ctx.drawImage(img, 0, 0);

  const pngDataUrl = canvas.toDataURL("image/png");
  const pngBase64 = pngDataUrl.split(",")[1];
  const binaryStr = atob(pngBase64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }

  return { bytes, width, height };
}

/**
 * Converts a single image into a high-quality PDF document using pdf-lib.
 */
export async function convertImageToPdf(
  imageBase64: string,
  inputMimeType: string,
  fileName: string,
  options?: ImageToPdfOptions
): Promise<{ dataUrl: string; base64: string; name: string; mimeType: string; size: number }> {
  const pdfDoc = await PDFDocument.create();
  const { bytes, width: imgWidth, height: imgHeight } = await imageBase64ToPngBytes(imageBase64, inputMimeType);
  const embeddedImage = await pdfDoc.embedPng(bytes);

  const pageSize = options?.pageSize || "fit";
  const margin = options?.margin ?? 0;

  let pageWidth = imgWidth;
  let pageHeight = imgHeight;

  if (pageSize === "a4-portrait") {
    pageWidth = 595.28;
    pageHeight = 841.89;
  } else if (pageSize === "a4-landscape") {
    pageWidth = 841.89;
    pageHeight = 595.28;
  } else if (pageSize === "letter") {
    pageWidth = 612;
    pageHeight = 792;
  }

  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  let drawWidth = imgWidth;
  let drawHeight = imgHeight;

  if (pageSize !== "fit") {
    const availWidth = Math.max(10, pageWidth - margin * 2);
    const availHeight = Math.max(10, pageHeight - margin * 2);
    const scale = Math.min(availWidth / imgWidth, availHeight / imgHeight);
    drawWidth = imgWidth * scale;
    drawHeight = imgHeight * scale;
  }

  const x = (pageWidth - drawWidth) / 2;
  const y = (pageHeight - drawHeight) / 2;

  page.drawImage(embeddedImage, {
    x,
    y,
    width: drawWidth,
    height: drawHeight,
  });

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const dataUrl = URL.createObjectURL(blob);

  // Convert to base64 chunked to prevent call-stack overflow with large files
  let binary = "";
  const len = pdfBytes.byteLength;
  const chunkSize = 8192;
  for (let i = 0; i < len; i += chunkSize) {
    const chunk = pdfBytes.subarray(i, Math.min(i + chunkSize, len));
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  const base64 = btoa(binary);

  const cleanName = `${fileName.replace(/\.[^/.]+$/, "")}.pdf`;

  return {
    dataUrl,
    base64,
    name: cleanName,
    mimeType: "application/pdf",
    size: pdfBytes.byteLength,
  };
}

/**
 * Converts multiple images into a combined multi-page PDF document.
 */
export async function convertMultipleImagesToPdf(
  images: ImageItemForPdf[],
  outputName: string,
  options?: ImageToPdfOptions
): Promise<{ dataUrl: string; base64: string; name: string; mimeType: string; size: number }> {
  if (images.length === 0) {
    throw new Error("No images provided for PDF conversion.");
  }

  const pdfDoc = await PDFDocument.create();
  const pageSize = options?.pageSize || "fit";
  const margin = options?.margin ?? 0;

  for (const imgItem of images) {
    const { bytes, width: imgWidth, height: imgHeight } = await imageBase64ToPngBytes(imgItem.base64, imgItem.type);
    const embeddedImage = await pdfDoc.embedPng(bytes);

    let pageWidth = imgWidth;
    let pageHeight = imgHeight;

    if (pageSize === "a4-portrait") {
      pageWidth = 595.28;
      pageHeight = 841.89;
    } else if (pageSize === "a4-landscape") {
      pageWidth = 841.89;
      pageHeight = 595.28;
    } else if (pageSize === "letter") {
      pageWidth = 612;
      pageHeight = 792;
    }

    const page = pdfDoc.addPage([pageWidth, pageHeight]);

    let drawWidth = imgWidth;
    let drawHeight = imgHeight;

    if (pageSize !== "fit") {
      const availWidth = Math.max(10, pageWidth - margin * 2);
      const availHeight = Math.max(10, pageHeight - margin * 2);
      const scale = Math.min(availWidth / imgWidth, availHeight / imgHeight);
      drawWidth = imgWidth * scale;
      drawHeight = imgHeight * scale;
    }

    const x = (pageWidth - drawWidth) / 2;
    const y = (pageHeight - drawHeight) / 2;

    page.drawImage(embeddedImage, {
      x,
      y,
      width: drawWidth,
      height: drawHeight,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const dataUrl = URL.createObjectURL(blob);

  let binary = "";
  const len = pdfBytes.byteLength;
  const chunkSize = 8192;
  for (let i = 0; i < len; i += chunkSize) {
    const chunk = pdfBytes.subarray(i, Math.min(i + chunkSize, len));
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  const base64 = btoa(binary);

  const cleanName = outputName.endsWith(".pdf") ? outputName : `${outputName.replace(/\.[^/.]+$/, "")}.pdf`;

  return {
    dataUrl,
    base64,
    name: cleanName,
    mimeType: "application/pdf",
    size: pdfBytes.byteLength,
  };
}
