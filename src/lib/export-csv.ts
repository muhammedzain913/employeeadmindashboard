export function exportCsv(
  filename: string,
  columns: { key: string; label: string }[],
  rows: Record<string, string | number | undefined>[],
) {
  const header = columns.map((c) => c.label).join(",");
  const lines = rows.map((row) =>
    columns
      .map((c) => {
        const value = row[c.key];
        const cell = value == null ? "" : String(value);
        const escaped = `"${cell.replace(/"/g, '""')}"`;
        return escaped;
      })
      .join(","),
  );
  const csv = [header, ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
