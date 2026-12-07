#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const pastaPosts = path.join(raiz, "conteudo", "posts");
const arquivoProjetos = path.join(raiz, "conteudo", "projects", "projetos.json");
const pastaSite = path.join(raiz, "docs");
const base = (process.env.SITE_URL || "https://melissamacedo.github.io/").replace(/\/?$/, "/");

const SECOES = [
  "Contexto e problema",
  "Objetivo e restrições",
  "Arquitetura e decisões",
  "Implementação e evidências",
  "Operação e riscos",
  "Resultado e próximos passos",
];
const DOMINIOS = ["java", "interfaces", "dados", "exercicios", "caderno"];
const TIPOS = ["article", "decision", "experiment", "runbook"];

function lerFrontmatter(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const meta = {};
  for (const linha of m[1].split(/\r?\n/)) {
    const i = linha.indexOf(":");
    if (i > 0) meta[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
  }
  return { meta, corpo: m[2] };
}

function arquivosMarkdown(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? arquivosMarkdown(p) : e.name.endsWith(".md") ? [p] : [];
  });
}

function escapar(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const erros = [];
const notas = [];

for (const arquivo of arquivosMarkdown(pastaPosts)) {
  const rel = path.relative(raiz, arquivo);
  const fm = lerFrontmatter(fs.readFileSync(arquivo, "utf8"));
  if (!fm) {
    erros.push(`${rel}: sem frontmatter`);
    continue;
  }
  const { meta, corpo } = fm;
  for (const campo of ["title", "slug", "domain", "type", "date", "status", "summary"]) {
    if (!meta[campo]) erros.push(`${rel}: falta o campo "${campo}"`);
  }
  if (meta.domain && !DOMINIOS.includes(meta.domain)) erros.push(`${rel}: domínio inválido "${meta.domain}"`);
  if (meta.type && !TIPOS.includes(meta.type)) erros.push(`${rel}: tipo inválido "${meta.type}"`);
  if (meta.date && Number.isNaN(Date.parse(meta.date))) erros.push(`${rel}: data inválida "${meta.date}"`);

  const titulos = [...corpo.matchAll(/^##\s+(.+?)\s*$/gm)].map((x) => x[1]);
  if (JSON.stringify(titulos) !== JSON.stringify(SECOES)) {
    erros.push(`${rel}: as seis seções devem aparecer nesta ordem: ${SECOES.join(" | ")}. Encontrado: ${titulos.join(" | ") || "nenhuma"}`);
  }
  if (meta.status === "published") notas.push({ ...meta, arquivo: rel.split(path.sep).join("/") });
}

let projetos = [];
if (fs.existsSync(arquivoProjetos)) {
  projetos = JSON.parse(fs.readFileSync(arquivoProjetos, "utf8"));
  for (const p of projetos) {
    if (!p.nome || !p.url) erros.push(`${path.relative(raiz, arquivoProjetos)}: projeto sem nome ou url`);
    for (const d of p.dominios || []) if (!DOMINIOS.includes(d)) erros.push(`projeto ${p.nome}: domínio inválido "${d}"`);
  }
}

if (erros.length) {
  console.error("Catálogo não gerado. Problemas encontrados:");
  for (const e of erros) console.error(` - ${e}`);
  process.exit(1);
}

notas.sort((a, b) => b.date.localeCompare(a.date));

const catalogo = { gerado_de: "conteudo/", notas, projetos };
fs.writeFileSync(path.join(pastaSite, "catalogo.json"), JSON.stringify(catalogo, null, 2) + "\n");

const itens = notas
  .map((n) => `    <item>
      <title>${escapar(n.title)}</title>
      <link>${base}nota.html</link>
      <guid>${base}nota.html</guid>
      <pubDate>${new Date(n.date).toUTCString()}</pubDate>
      <description>${escapar(n.summary)}</description>
    </item>`)
  .join("\n");
fs.writeFileSync(
  path.join(pastaSite, "feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Caderno · Melissa Macedo</title>
    <link>${base}</link>
    <description>Notas de estudo e projetos de Melissa Macedo.</description>
    <language>pt-BR</language>
${itens}
  </channel>
</rss>
`
);

const urls = ["", ...notas.map(() => "nota.html")].filter((u, i, a) => a.indexOf(u) === i);
fs.writeFileSync(
  path.join(pastaSite, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join("\n")}
</urlset>
`
);

console.log(`Catálogo gerado: ${notas.length} nota(s) publicada(s), ${projetos.length} projeto(s).`);
