# Caderno técnico

Instruções de manutenção do caderno publicado pelo GitHub Pages em <https://melissamacedo.github.io/>.

## Estrutura

- `conteudo/posts/` — anotações em Markdown com frontmatter e seis seções obrigatórias.
- `conteudo/projects/projetos.json` — catálogo de repositórios públicos exibidos no site.
- `conteudo/documents/` — materiais de apoio e documentos publicados.
- `conteudo/modelos/_modelo.md` — modelo base para criar novas notas.
- `docs/` — site estático publicado pelo GitHub Pages (`index.html`, `nota.html`, `estilos.css`, `app.js`, `catalogo.json`, `feed.xml` e `sitemap.xml`).

## Atualização do catálogo

Para validar as notas e regenerar `docs/catalogo.json`, `docs/feed.xml` e `docs/sitemap.xml`:

```bash
node scripts/montar-catalogo.js
```
