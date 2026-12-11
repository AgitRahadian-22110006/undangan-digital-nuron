// Menyisipkan pratinjau WhatsApp (judul, kalimat, gambar) sesuai nama tamu di ?to=
import { invitationData as D } from "../src/data/invitationData.js";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default async function handler(req, res) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const origin = `https://${host}`;
  const raw = Array.isArray(req.query.to) ? req.query.to[0] : req.query.to || "";
  const guest = String(raw).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60);

  try {
    const r = await fetch(`${origin}/index.html`);
    if (!r.ok) throw new Error(`index.html ${r.status}`);
    let html = await r.text();

    const names = D.meta.shareNames || `${D.couple.groom.nickName} & ${D.couple.bride.nickName}`;
    const title = `Undangan ${names}`;
    // WhatsApp menyatukan baris baru menjadi satu paragraf, jadi tiap kalimat diakhiri titik.
    const desc = [
      guest && `Kepada Yth. ${guest}.`,
      "Dengan hormat, kami mengundang Anda untuk hadir di hari pernikahan kami.",
      "Klik tautan di bawah untuk membuka undangan.",
    ].filter(Boolean).join(" ");
    const url = `${origin}/${guest ? `?to=${encodeURIComponent(guest)}` : ""}`;

    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, "")
      .replace(/<meta\s+(?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\s*/gi, "");

    const tags = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(desc)}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:locale" content="id_ID" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(desc)}" />`,
      `<meta property="og:image" content="${esc(origin + (D.meta.image || D.media.cover))}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${esc(title)}" />`,
      `<meta property="og:url" content="${esc(url)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
    ].map((t) => `    ${t}\n`).join("");

    html = html.replace("</head>", `${tags}  </head>`);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    res.status(200).send(html);
  } catch (e) {
    console.error(e);
    res.redirect(307, `/index.html${guest ? `?to=${encodeURIComponent(guest)}` : ""}`);
  }
}