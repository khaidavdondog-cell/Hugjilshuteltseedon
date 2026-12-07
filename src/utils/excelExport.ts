/**
 * Lightweight zero-dependency Excel (.xls) generator using UTF-8 SpreadsheetML 2003 XML.
 * Preserves Mongolian Cyrillic characters cleanly in Microsoft Excel, Google Sheets, and LibreOffice,
 * and sanitizes cells against spreadsheet formula injection (=, +, -, @, tab, CR).
 */

export function formatTimestampForDisplay(ts: unknown): string {
  if (!ts) return '';
  let date: Date | null = null;
  if (ts instanceof Date) {
    date = ts;
  } else if (
    typeof ts === 'object' &&
    'toDate' in ts &&
    typeof (ts as { toDate: unknown }).toDate === 'function'
  ) {
    date = (ts as { toDate: () => Date }).toDate();
  } else if (
    typeof ts === 'object' &&
    'seconds' in ts &&
    typeof (ts as { seconds: unknown }).seconds === 'number'
  ) {
    date = new Date((ts as { seconds: number }).seconds * 1000);
  } else if (typeof ts === 'number' || typeof ts === 'string') {
    const parsed = new Date(ts);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  }

  if (!date || Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function sanitizeSpreadsheetCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  // Prevent formula injection in Excel / Google Sheets / LibreOffice
  if (/^[=+\-@\t]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function downloadExcelXls(params: {
  filename: string;
  sheetName: string;
  headers: string[];
  rows: Array<Array<string | number | null | undefined>>;
  colWidths?: number[];
}): void {
  const { filename, sheetName, headers, rows, colWidths } = params;
  const safeSheetName =
    sheetName.replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31) || 'Sheet1';
  const safeFilename = filename.toLowerCase().endsWith('.xls') ? filename : `${filename}.xls`;

  const columnsXml = headers
    .map((_, idx) => {
      const width = colWidths?.[idx] ?? 150;
      return `<Column ss:AutoFitWidth="0" ss:Width="${width}"/>`;
    })
    .join('');

  const headerRowXml = `<Row ss:Height="26">${headers
    .map(
      (h) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(
          sanitizeSpreadsheetCell(h)
        )}</Data></Cell>`
    )
    .join('')}</Row>`;

  const bodyRowsXml = rows
    .map((row) => {
      const cells = headers
        .map((_, idx) => {
          const raw = row[idx];
          if (typeof raw === 'number' && Number.isFinite(raw)) {
            return `<Cell ss:StyleID="Body"><Data ss:Type="Number">${raw}</Data></Cell>`;
          }
          const safeText = sanitizeSpreadsheetCell(raw);
          return `<Cell ss:StyleID="Body"><Data ss:Type="String">${escapeXml(safeText)}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('\n      ');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:html="http://www.w3.org/TR/REC-html40">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Top"/>
      <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#1F2024"/>
    </Style>
    <Style ss:ID="Header">
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1F2024" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D0D5DD"/>
      </Borders>
    </Style>
    <Style ss:ID="Body">
      <Alignment ss:Vertical="Top" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EAECF0"/>
      </Borders>
    </Style>
  </Styles>
  <Worksheet ss:Name="${escapeXml(safeSheetName)}">
    <Table>
      ${columnsXml}
      ${headerRowXml}
      ${bodyRowsXml}
    </Table>
  </Worksheet>
</Workbook>`;

  // Prefix UTF-8 BOM so older Excel locales auto-detect Cyrillic UTF-8 reliably
  const blob = new Blob(['\uFEFF', xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
