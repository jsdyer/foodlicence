export const fold = (s) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function filter(rows, q, type = "") {
  const words = fold(q).trim().split(/\s+/);
  return rows.filter((r) => {
    if (type && r[1] !== type) return false;
    const text = fold(r.join(" "));
    return words.every((w) => text.includes(w));
  });
}
// CFIA quotes commas and can put multiple establishments on separate lines.
export function csv(text) {
  const records = [];
  let row = [],
    v = "",
    quoted = false,
    literal = false;
  const invalid = () => {
    throw Error(
      "Choose the English CFIA entire listing CSV with its original headings.",
    );
  };
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i <= text.length; i++) {
    const c = text[i] ?? "\n";
    if (c === '"') {
      const next = text[i + 1] ?? "\n";
      if (!quoted) {
        if (v.trim()) invalid();
        quoted = true;
      } else if (!literal && next === '"') {
        v += '"';
        i++;
      } else if (literal || (next !== "," && next !== "\n")) {
        // The CFIA export also wraps nicknames in single pairs of raw
        // quotation marks. A closing nickname quote may touch the field end.
        v += '"';
        literal = !literal;
      } else quoted = false;
    } else if (!quoted && (c === "," || c === "\n")) {
      row.push(v.trim());
      v = "";
      if (c === "\n") {
        if (row.some(Boolean)) records.push(row);
        row = [];
      }
    } else v += c;
  }
  const head = records.shift() || [],
    headings = head.map(fold),
    cols = [
      "food licence number",
      "legal name",
      "address",
      "also doing business as",
      "included establishments",
    ].map((k) => headings.indexOf(k) === headings.lastIndexOf(k) ? headings.indexOf(k) : -1);
  if (
    quoted ||
    cols.includes(-1) ||
    !records.length ||
    records.some((r) => r.length !== head.length || !r[cols[0]] || !r[cols[1]])
  ) invalid();
  return records.map((r) => cols.map((i) => r[i]));
}
