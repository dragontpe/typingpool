import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";
import { COLS } from "../types";
import type { Page, Session } from "../types";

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

  // Load Special Elite from public assets
  let font;
  try {
    const fontBytes = await fetch("/fonts/SpecialElite-Regular.ttf").then((r) =>
      r.arrayBuffer()
    );
    font = await pdfDoc.embedFont(fontBytes, { subset: true });
  } catch {
    font = await pdfDoc.embedFont(StandardFonts.Courier);
  }

  const allPages: Page[] = [...session.completedPages, session.currentPage];

  const availableWidth = A4_WIDTH_PT - MARGIN_PT * 2;
  const fontSize = availableWidth / COLS / 0.6; // approximate Special Elite width ratio
  // Special Elite at typical settings ~14pt fits nicely; clamp
  const effectiveFontSize = Math.min(14, Math.max(10, fontSize));
  const lineHeight = effectiveFontSize * 1.5;

  for (const page of allPages) {
    const pdfPage = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
    let y = A4_HEIGHT_PT - MARGIN_PT - effectiveFontSize;
    for (const row of page.rows) {
      // Draw with subtle ink-variation via slight opacity jitter
      const sanitized = row.replace(/\s+$/, "");
      if (sanitized.length > 0) {
        pdfPage.drawText(sanitized, {
          x: MARGIN_PT,
          y,
          size: effectiveFontSize,
          font,
          color: rgb(0.15, 0.12, 0.1),
        });
      }
      y -= lineHeight;
      if (y < MARGIN_PT) break;
    }
  }

  const bytes = await pdfDoc.save();
  await writeFile(filePath, bytes);
}
