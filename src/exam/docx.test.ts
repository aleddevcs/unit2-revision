import { describe, expect, it } from "vitest";
import { crc32, makeDocx, zip } from "./docx";

/** Read the stored (uncompressed) files back out of a zip. */
function unzip(data: Uint8Array): Record<string, string> {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const files: Record<string, string> = {};
  let at = 0;
  while (view.getUint32(at, true) === 0x04034b50) {
    const size = view.getUint32(at + 18, true);
    const nameLength = view.getUint16(at + 26, true);
    const name = new TextDecoder().decode(data.subarray(at + 30, at + 30 + nameLength));
    const body = data.subarray(at + 30 + nameLength, at + 30 + nameLength + size);
    expect(crc32(body)).toBe(view.getUint32(at + 14, true));
    files[name] = new TextDecoder().decode(body);
    at += 30 + nameLength + size;
  }
  expect(view.getUint32(data.length - 22, true)).toBe(0x06054b50);
  expect(view.getUint16(data.length - 22 + 10, true)).toBe(Object.keys(files).length);
  return files;
}

describe("the Word writer", () => {
  it("works out CRC-32 like zip tools do", () => {
    expect(crc32(new TextEncoder().encode("hello"))).toBe(0x3610a686);
  });

  it("writes a zip that can be read back", () => {
    const files = unzip(zip([{ name: "a.txt", data: new TextEncoder().encode("café") }]));
    expect(files).toEqual({ "a.txt": "café" });
  });

  it("makes a document with headings, text, tables and pictures", () => {
    const files = unzip(
      makeDocx(
        [
          { t: "heading", level: 1, text: "Summer 2023 Section A" },
          { t: "para", text: 'output "Not Found" & <stop>\nnext line', mono: true },
          { t: "table", rows: [["Field", "Type"], ["Name", "String"]], header: true },
          { t: "image", png: new Uint8Array([137, 80, 78, 71]), width: 1200, height: 600, alt: "Your flowchart" },
        ],
        "Test",
      ),
    );
    expect(Object.keys(files).sort()).toEqual([
      "[Content_Types].xml",
      "_rels/.rels",
      "docProps/core.xml",
      "word/_rels/document.xml.rels",
      "word/document.xml",
      "word/media/image1.png",
      "word/styles.xml",
    ]);
    const doc = files["word/document.xml"];
    expect(doc).toContain('<w:pStyle w:val="Heading1"/>');
    expect(doc).toContain("output &quot;Not Found&quot; &amp; &lt;stop&gt;");
    expect(doc).toContain("<w:br/>");
    expect(doc).toContain("<w:tbl>");
    // 1200px wide is scaled down to fit the page (600px), keeping its shape.
    expect(doc).toContain(`cx="${600 * 9525}" cy="${300 * 9525}"`);
    expect(files["word/_rels/document.xml.rels"]).toContain('Target="media/image1.png"');
  });
});
