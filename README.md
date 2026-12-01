# Graziele Leite · Fisioterapia Pediátrica

Landing page estática (HTML + CSS + JS, sem build e sem banco de dados).
O único contato é o link do WhatsApp (`wa.me`).

## Estrutura

```
index.html            todo o conteúdo do site (textos em pt-BR)
assets/css/style.css  cores e fontes no primeiro bloco (:root)
assets/js/main.js     scroll suave, trilha das 4 etapas, WhatsApp, relógio
assets/img/           fotos (coloque aqui) e favicon
```

## Ver no computador

Abra o `index.html` no navegador. Se preferir um servidor local:

```
npx serve .
```

## O que preencher antes de divulgar

Procure por `TROCAR`, `CONFIRMAR` e `a preencher` no `index.html`:

- **Fotos**: há dois espaços reservados (hero e "Sobre"). Salve as fotos em `assets/img/`
  (formato retrato 4:5, ~1200×1500 px, `.jpg` ou `.webp`) e troque o
  `<div class="slot …">…</div>` pela linha `<img …>` que está no comentário logo acima.
- **CREFITO-7**: número do registro (seção "Sobre" e rodapé).
- **Formação e especializações** (seção "Sobre").
- **Instagram** (seção de contato).
- **Dúvidas**: confirmar local de atendimento, encaminhamento e convênios.
- **Depoimentos**: só reais, com autorização escrita da família, e conferindo as regras de
  publicidade do COFFITO. Se não houver, apague a seção `#depoimentos`.
- **Imagem de compartilhamento** (`og:image`, 1200×630) — opcional.

## WhatsApp

Número e mensagem pronta ficam no topo de `assets/js/main.js` (`WHATSAPP` e `WA_TEXT`).

## Cores

No início de `assets/css/style.css`: `--accent` é a cor de destaque (verde-água),
`--ground` o fundo e `--dark` a faixa de contato.

## Publicar

- **GitHub Pages**: Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
- **Hostinger**: envie todo o conteúdo desta pasta (menos `.git`) para `public_html`
  pelo Gerenciador de Arquivos ou FTP. Todos os caminhos são relativos, então funciona
  igual nos dois lugares.
