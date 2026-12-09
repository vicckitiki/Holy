# Holy ✝ · Curso de Fé, Teologia e História 🙏🏻

App web (PWA) de estudo e oração católica, construído a partir do livro-guia **“Curso de Fé, Teologia e História”**.
Funciona no celular e no computador, pode ser instalado na tela inicial e roda offline.

## O que tem

- **Curso completo** (12 módulos + introdução + 4 apêndices): 59 seções com texto, tabelas, 23 ilustrações, referências (livros, documentos, artigos, vídeos, sites) e perguntas de revisão. Progresso por seção, anotações e respostas salvas.
- **Hoje**: data, tempo litúrgico, cor, ano A/B/C, ciclo ferial, celebrações, reflexão do dia, atalhos de oração e continuação do estudo.
- **Orar**: Santo Terço guiado (mistérios do dia, meditação, contador de contas), Liturgia das Horas (roteiros de Ofício das Leituras, Laudes, Hora Média, Vésperas e Completas), biblioteca de 20 orações com favoritos, Lectio Divina com cronômetro e Exame de consciência.
- **Estudar**: cartões de memória com repetição espaçada (hebraico, grego, latim e glossário), quiz, plano de estudos de 12 meses, planos de leitura bíblica (gerador por livros e dias) e biblioteca de livros com status.
- **Lembretes**: horários configuráveis (Laudes, Angelus, Hora da Misericórdia, Vésperas, Terço, Estudo, Completas, Ofício das Leituras), notificações do navegador e **exportação .ics** (alarmes diários no calendário do celular).
- **Mais**: diário espiritual, calendário litúrgico mensal, busca em todo o conteúdo, temas claro/escuro/sépia, tamanho de fonte, backup e importação dos dados.

## Como usar

Abra `index.html` por um servidor estático (a leitura do JSON exige HTTP):

```bash
python3 -m http.server 8000   # depois acesse http://localhost:8000
```

Publicação: qualquer hospedagem estática serve (GitHub Pages, Netlify, Vercel, Cloudflare Pages). Mantenha a pasta inteira.

### Lembretes confiáveis

Navegadores só disparam notificações de um site enquanto ele está aberto/instalado e ativo. Para alarmes confiáveis com o app fechado, use **Mais → Lembretes → Baixar lembretes (.ics)** e abra o arquivo no calendário do celular: ele cria eventos diários com alarme.

### Instalar

- Android (Chrome): menu ⋮ → Instalar app.
- iPhone/iPad (Safari): Compartilhar → Adicionar à Tela de Início.

## Estrutura

```
index.html · sw.js · manifest.webmanifest
css/styles.css
js/data.js        dados estáticos (terço, horas, lembretes, plano bíblico)
js/util.js        estado, calendário litúrgico, lembretes (.ics/notificações)
js/app.js         roteador, home, curso, busca
js/views_pray.js  terço, horas, orações, lectio, exame
js/views_study.js estudar e mais
data/content.json conteúdo do livro estruturado
assets/figs/      ilustrações
tools/            scripts que extraem o conteúdo do PDF para o JSON
livro/            PDF do livro-guia
```

## Aviso

Material formativo. Não substitui o acompanhamento de um padre ou catequista, nem os textos litúrgicos oficiais. Os links de “Liturgia diária” e “Liturgia das Horas” são configuráveis em **Mais → Configurações**.
