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
    quoted = false;
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i <= text.length; i++) {
    const c = text[i] ?? "\n";
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        v += '"';
        i++;
      } else quoted = !quoted;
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
    cols = [
      "food licence number",
      "legal name",
      "address",
      "also doing business as",
      "included establishments",
    ].map((k) => head.findIndex((x) => fold(x) === k));
  if (
    quoted ||
    cols.includes(-1) ||
    !records.length ||
    records.some((r) => r.length !== head.length)
  )
    throw Error(
      "Choose the English CFIA entire listing CSV with its original headings.",
    );
  return records.map((r) => cols.map((i) => r[i]));
}
