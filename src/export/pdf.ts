import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";
import { COLS, PAPER_STOCKS } from "../types";
import type { Page, Session } from "../types";
import { getFont as getTypewriterFont } from "../fonts";

const A4_WIDTH_PT = 595.28; // 210mm @ 72dpi
const A4_HEIGHT_PT = 841.89; // 297mm @ 72dpi

// Typewriter-style margins: ~25mm (1") all around
const MARGIN_PT = 72;

export async function exportSessionToPdf(session: Session): Promise<void> {
  // Ask user where to save
  const defaultName = `${session.name.replace(/[^a-z0-9 _-]/gi, "_")}.pdf`;
  const filePath = await save({
    defaultPath: defaultName,
    filters: [{ name: "PDF", extensions: ["pdf"] }],
  });
  if (!filePath) return;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  // Load the session's chosen typewriter font from public assets
  const twFont = getTypewriterFont(session.fontId);
  let font;
  try {
    const fontBytes = await fetch(twFont.file).then((r) => r.arrayBuffer());
    font = await pdfDoc.embedFont(fontBytes, { subset: true });
  } catch {
    font = await pdfDoc.embedFont(StandardFonts.Courier);
  }

  // Load paper texture if not plain
  const stock = PAPER_STOCKS.find((s) => s.id === session.paperStock) ?? PAPER_STOCKS[0];
  let paperImage: Awaited<ReturnType<typeof pdfDoc.embedJpg>> | null = null;
  if (stock.file) {
    try {
      const imgBytes = await fetch(`/paper/${stock.file}`).then((r) =>
        r.arrayBuffer()
      );
      paperImage = await pdfDoc.embedJpg(imgBytes);
    } catch {
      // Fall back to no texture
    }
  }

  const allPages: Page[] = [...session.completedPages, session.currentPage];

  const availableWidth = A4_WIDTH_PT - MARGIN_PT * 2;
  const fontSize = availableWidth / COLS / 0.6; // approximate Special Elite width ratio
  // Special Elite at typical settings ~14pt fits nicely; clamp
  const effectiveFontSize = Math.min(14, Math.max(10, fontSize));
  const spacing = session.lineSpacing ?? 1;
  const lineHeight = effectiveFontSize * 1.5 * spacing;

  const INK_BLACK = rgb(0.15, 0.12, 0.1);
  const INK_RED = rgb(0.56, 0.16, 0.15);
  const charWidthPt = effectiveFontSize * 0.6; // Special Elite is near-monospace

  for (const page of allPages) {
    const pdfPage = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);

    // Draw paper texture as full-bleed background
    if (paperImage) {
      pdfPage.drawImage(paperImage, {
        x: 0,
        y: 0,
        width: A4_WIDTH_PT,
        height: A4_HEIGHT_PT,
      });
    }

    let y = A4_HEIGHT_PT - MARGIN_PT - effectiveFontSize;
    for (let r = 0; r < page.rows.length; r++) {
      const row = page.rows[r];
      const colors = page.colorRows?.[r] ?? "";
      const trimmedLen = row.replace(/\s+$/, "").length;
      if (trimmedLen > 0) {
        let i = 0;
        while (i < trimmedLen) {
          const isRed = colors[i] === "r";
          let j = i + 1;
          while (j < trimmedLen && (colors[j] === "r") === isRed) j++;
          const segment = row.substring(i, j);
          pdfPage.drawText(segment, {
            x: MARGIN_PT + i * charWidthPt,
            y,
            size: effectiveFontSize,
            font,
            color: isRed ? INK_RED : INK_BLACK,
          });
          i = j;
        }
      }
      y -= lineHeight;
      if (y < MARGIN_PT) break;
    }
  }

  const bytes = await pdfDoc.save();
  await writeFile(filePath, bytes);
}
