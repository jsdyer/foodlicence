import { csv, filter } from "./model.mjs";
import { $, el, link, read, count } from "./ui.mjs";
const official =
  "https://apps.inspection.canada.ca/webapps/foodlicenceregistry/en?";
let local = [],
  limit = 12,
  seq = 0;
function imported() {
  const matches = filter(local, $("federal").value);
  $("local").replaceChildren();
  $("fileStatus").textContent = local.length
    ? count(matches.length) +
      " matches in " +
      count(local.length) +
      " imported rows. Check the date of your file."
    : "No file loaded.";
  for (const [n, name, address, alias, sites] of matches.slice(0, limit)) {
    const a = el("article");
    a.append(el("span", n, "tag"), el("h3", name), el("p", address));
    if (alias) a.append(el("p", "Also listed as " + alias));
    if (sites) {
      const d = el("details");
      d.append(el("summary", "Included establishments"), el("p", sites));
      a.append(d);
    }
    a.append(
      link(
        "Send this number to CFIA to recheck ↗",
        official +
          new URLSearchParams({ LicenceNumber: n, btnSubmit: "Submit" }) +
          "#table-heading",
      ),
    );
    $("local").append(a);
  }
  $("next").hidden = matches.length <= limit;
}
$("file").onchange = async () => {
  const ticket = ++seq,
    f = $("file").files[0];
  local = [];
  limit = 12;
  imported();
  if (!f) return;
  try {
    if (f.size > 40000000)
      throw Error(
        "File is too large to open in this tab. Use the official search above.",
      );
    const text = await f.text();
    if (ticket !== seq) return;
    local = csv(text);
    imported();
  } catch (e) {
    $("fileStatus").textContent = e.message;
  }
};
$("forget").onclick = () => {
  seq++;
  local = [];
  $("file").value = $("federal").value = "";
  imported();
};
$("next").onclick = () => {
  limit += 12;
  imported();
};
$("federal").oninput = () => {
  limit = 12;
  imported();
};
try {
  const [rows, s] = await Promise.all(
    ["./data/premises.json", "./data/status.json"].map(read),
  );
  $("date").textContent =
    "Provincial data updated " +
    s.updated +
    " · file checked " +
    (s.checked_at || "offline sample") +
    ". Status labels describe that edition. Confirm current details with the province.";
  for (const t of [...new Set(rows.map((r) => r[1]).filter(Boolean))].sort())
    $("type").add(new Option(t, t));
  let n = 12;
  function draw() {
    const hits = filter(rows, $("q").value, $("type").value);
    $("status").textContent =
      count(hits.length) +
      " matching permit rows out of " +
      count(rows.length) +
      ". A facility can have multiple permits.";
    $("results").replaceChildren();
    for (const [name, type, state, address, town] of hits.slice(0, n)) {
      const a = el("article");
      a.append(
        el("span", state || "Status unavailable", "tag"),
        el("h3", name),
        el("p", type),
        el("p", [address, town].filter(Boolean).join(", ")),
        link("Provincial source file", s.source),
      );
      $("results").append(a);
    }
    $("more").hidden = hits.length <= n;
  }
  $("more").onclick = () => {
    n += 12;
    draw();
  };
  $("q").oninput = $("type").onchange = () => {
    n = 12;
    draw();
  };
  draw();
} catch {
  $("status").textContent =
    "The provincial copy is unavailable. Use the source below. Federal searches still work.";
}
