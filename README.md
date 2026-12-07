# melissamacedo.github.io

Caderno técnico e índice de projetos públicos de Melissa Macedo, publicado pelo GitHub Pages em <https://melissamacedo.github.io/>.

## Estrutura

- `conteudo/` — fonte das notas em Markdown (`posts/`), projetos (`projects/projetos.json`), documentos (`documents/`) e modelo de nota (`modelos/_modelo.md`).
- `docs/` — site estático servido pelo GitHub Pages (`index.html`, `nota.html`, `estilos.css`, `app.js`, `catalogo.json`, `feed.xml` e `sitemap.xml`).
- `scripts/montar-catalogo.js` — valida o frontmatter e as seis seções obrigatórias das notas e gera `docs/catalogo.json`, `docs/feed.xml` e `docs/sitemap.xml`.

## Atualizar o catálogo

```bash
node scripts/montar-catalogo.js
```
