import { ADDRESS, RESTAURANT_INFO } from "@/lib/constants";
import { hoursLines } from "@/lib/hours";
import { LANGS, defineCopy, isLang } from "@/lib/i18n";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

const COPY = defineCopy({
  en: {
    title: "You are offline",
    text: "This page needs the internet. We will open it as soon as you are connected again. You can still call us.",
    call: "Call",
    retry: "Try again",
    hours: "Opening hours",
    address: "Address",
  },
  fr: {
    title: "Vous êtes hors ligne",
    text: "Cette page a besoin d’internet. Elle s’ouvrira dès que vous serez reconnecté. Vous pouvez toujours nous appeler.",
    call: "Appeler le",
    retry: "Réessayer",
    hours: "Horaires",
    address: "Adresse",
  },
});

/**
 * Kept on the visitor's phone by public/sw.js and shown when there is no connection. Everything it
 * needs is inside it, apart from the icon that sw.js keeps too, because nothing else can load.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return new Response(null, { status: 404 });
  const t = COPY[lang];
  const hours = hoursLines(lang)
    .map(({ label, hours }) => `<p>${label}: ${hours}</p>`)
    .join("");

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0a0a0a">
<title>${t.title} | MyWay Restaurant</title>
<style>
*{box-sizing:border-box;margin:0}
body{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:32px 24px;background:#0a0a0a;color:#d4d4d4;font:16px/1.6 system-ui,sans-serif;text-align:center}
main{max-width:26rem}
img{display:block;margin:0 auto 24px}
h1{font:italic 400 2.25rem/1.15 Georgia,serif;color:#c5a837;margin-bottom:16px}
h2{font-size:.875rem;color:#c5a837;margin:24px 0 4px}
.actions{display:grid;gap:12px;margin:32px 0;padding-bottom:32px;border-bottom:1px solid #404040}
a,button{display:block;width:100%;padding:16px 24px;border-radius:999px;border:1px solid #c5a837;font:700 1rem/1.2 system-ui,sans-serif;text-decoration:none;cursor:pointer}
a{background:#c5a837;color:#000}
button{background:none;color:#c5a837}
:focus-visible{outline:2px solid #fff;outline-offset:3px}
</style>
</head>
<body>
<main>
<img src="/icons/icon-192.png" alt="MyWay" width="112" height="112">
<h1>${t.title}</h1>
<p>${t.text}</p>
<div class="actions">
<a href="tel:${RESTAURANT_INFO.phone.replace(/\s/g, "")}">${t.call} ${RESTAURANT_INFO.phone}</a>
<button type="button" onclick="location.reload()">${t.retry}</button>
</div>
<h2>${t.hours}</h2>
${hours}
<h2>${t.address}</h2>
<p>${ADDRESS[lang]}</p>
</main>
<script>addEventListener("online",function(){location.reload()})</script>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
