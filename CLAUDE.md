# Tela Viva — contexto do projeto (ler antes de qualquer tarefa)

Interlocutor: Erico (enfermeiro, sócio da 7Safe). PT-BR no texto; inglês em código, variáveis, commits e nomes de arquivo.
Tom: direto e técnico, sem rodeios de cortesia. Trade-off → opções com prós/contras em uma linha, depois recomendação.
Módulo novo → apresentar plano e esperar "ok" antes de codar.

## O que é
Landing page **Tela Viva — Cuidados para Pele Tatuada**. Erico é representante oficial da **Pele Rara®** (marca da Sympol Biotecnologia LTDA) para o segmento de tatuagem. Produto: Kit Tattoo (Espuma Facial de Sensação Ultra-Leve 150 ml, BioBloc + Hidratante Concentrado 60 g, BioCic®; antes era 30 g, trocado por decisão do Erico).
Diferencial: protocolo em 3 fases, com preparo ANTES da tatuagem.
Operadora: JSETTE7 Comércio de Produtos Médicos e Hospitalares LTDA, CNPJ 54.765.439/0001-34 (a marca é Tela Viva; o nome da empresa só aparece no rodapé/JSON-LD).
Objetivo: **loja** (decisão do Erico, 03/12/2026). Na Shopify (produção) o Kit tem preço (R$ 179,90, vindo do produto `kit-pos-tatuagem`) e botão "Comprar o Kit" que leva ao checkout da Shopify (`/cart/<variant>:1`; Mercado Pago Checkout Pro e Pix ativos). O espelho do GitHub Pages segue em modo captação ("Quero ser avisado"). Captação B2B (formulário de parcerias) continua.
Política de Privacidade em `politica-de-privacidade.html` (Vite multi-page), com link no formulário e no rodapé. Minuta v1.0, pendente de revisão jurídica; atualizar a lista de operadores sempre que mudar um fornecedor.

## Estado atual (branch feat/flyer-redesign; main ainda com a versão anterior até o merge)
**Produção: https://telaviva.art.br, hospedado na Shopify** (tema `telaviva-shopify-tema`, publicado em 03/12/2026 a partir do redesign do flyer; o tema anterior ficou como rascunho para reverter). O GitHub Pages (https://ericolimaeducador-ux.github.io/telaviva/) é espelho de teste. Imagens do flyer, poster e `hero.mp4` já estão em **Conteúdo → Arquivos da Shopify** (mesmos nomes de `public/`) e o tema as lê por `file_url` (03/12/2026). **Só as fontes (CSS) ainda vêm do GitHub Pages** (`MEDIA_BASE` em `scripts/build-shopify.mjs`; a Shopify não importa fonte por URL): não apagar o Pages sem subir as `.woff2` e ajustar o tema. Ao renomear/adicionar mídia: subir em Arquivos com o mesmo nome antes de publicar o tema. Dados da empresa na loja: UroShop Saúde / Loggen (Mauá/SP), não a JSETTE7 do espelho.
Como atualizar a loja: `npm run build && node scripts/build-shopify.mjs` gera `shopify/{layout,sections,assets}`; colar cada arquivo no editor de código de um **duplicado** do tema (layout/telaviva.liquid, sections/telaviva-landing.liquid, assets/telaviva.css, assets/telaviva.js), conferir em `?preview_theme_id=<id>` e só então publicar. og-image novo (`og-image.png`) já está em Arquivos e no layout.
Site refeito (03/12/2026) a partir do flyer "Pele Rara — Flyer Tatuagem": conteúdo, textos e artes saem exclusivamente dele (`public/img/flyer/`, extraídas do PDF sem alteração). Nome e logo do site são **Tela Viva** (marca no topo, no hero e no rodapé); a Pele Rara® aparece como marca dos produtos e crédito do material.
Seções: hero (vídeo `public/video/hero.mp4`, em loop, mudo, no topo; recorte de 25 s do vídeo oficial Pele Rara® de 40 s (original 1920×1080 com áudio, fora do repo): sem o cartão final ("100% vegana/cruelty-free" e outro WhatsApp) e sem a cena "Não soma inflamação" (22,2–26,0 s do original); pausa por botão e por `prefers-reduced-motion`) + tese, etapas 00–03, produtos do Kit, "uma perna com cada produto", evidências (6 ensaios), parcerias (formulário), contato. Sem FAQ, sem preço, sem checkout.
Operadora, CNPJ e endereço no rodapé/JSON-LD (JSETTE7). Política de Privacidade em `politica-de-privacidade.html` (minuta v1.0, pendente de revisão jurídica; atualizar a lista de operadores ao mudar fornecedor).
Formulário B2B: só abre o WhatsApp oficial com a mensagem pré-preenchida (decisão do Erico, 03/10/2026). Sem backend.

## Design (travado — segue o flyer, decisão do Erico 03/12/2026)
- Branco `#FFFFFF` e preto `#0A0A0A`; seções de evidência e parcerias em fundo preto. Sem pastéis, sem gradientes.
- Tipografia: Montserrat (corpo e títulos), Oswald (títulos dos ensaios), JetBrains Mono (rótulos em caixa-alta). Fontes self-hosted (@fontsource).
- Elementos do flyer: filete + rótulo duplo, quadrado numerado, pílula de legenda, barra de rodapé em mono.
- Logo/nome: Tela Viva (marca em SVG inline `currentColor`; `public/brand/` guarda os arquivos). Nunca trocar pelo logo da Pele Rara®.
- WCAG AA: contraste ≥ 4,5:1, alvos ≥ 44 px, `prefers-reduced-motion` respeitado.

## Compliance — fonte de verdade: o flyer Pele Rara® (decisão do Erico, 03/12/2026)
- Textos, imagens e ensaios vêm só do flyer, com crédito Pele Rara® e "uso autorizado pelo fabricante". Imagens sem alteração (exceto recorte). O Erico tem respaldo do fabricante para as fotos e o comparativo das pernas.
- Redação autorizada pelo Erico: "regeneração / favorece a recuperação da pele" (nunca "cicatriza"); termo genérico no lugar de infecção, queloide e hematoma ("intercorrências na pele", "alterações pontuais"); "ação calmante" em vez de redução de inflamação; "calor local" no lugar de "febre local". Não reintroduzir os termos originais.
- Comparativo das pernas, conforme o flyer: perna 1 (figura feminina, pele avermelhada) = produto do mercado; perna 2 (tigre) = Pele Rara®. O depoimento antigo da Paula Carolina (legendas ao contrário) saiu do site; só volta com autorização escrita e legendas conferidas na página da Pele Rara®.
- Vitrines de produto: itens do carrinho (Espuma Facial de Sensação Ultra-Leve 150 ml + Hidratante Concentrado 60 g). Hidratante Reforço Protetor só em texto.
- Continuam proibidos sem documento do fabricante: "vegano", "cruelty-free", "dermatologicamente testado", nº ANVISA, "troca 30 dias", "envio rastreado", prazos de resposta. Nunca inventar número de registro, métrica ou estudo.
- Não incluir no site rotina de uso detalhada (frequências) que não esteja no flyer. Rodapé mantém: não aplicar o hidratante sobre ferida aberta ou crosta.
- Produtos e rótulos da Pele Rara® nunca recebem a marca Tela Viva; Tela Viva é a loja/representante.
- Sem rosto nem antes/depois gerados por IA; sem ilustrações próprias de mecanismo.
- Ao falar de evidência (fora do site), lembrar que os ensaios são in vitro, ex vivo e imuno-histoquímica, não estudo clínico em pele tatuada.

## Stack e armadilhas
Vite 5, HTML/CSS/JS puros (ES modules). `vite.config.js` → `base: '/telaviva/'`.
- Vite reescreve caminhos absolutos em HTML, mas NÃO em `url()` de CSS: imagens de CSS ficam em `src/assets/` (relativas); imagens de `<img>` em `public/`.
- Em ambiente de nuvem o navegador de teste bloqueia localhost; conferência visual é do Erico.
- Sem segredos no código. `.env*` fora do git. Telefone/e-mail públicos são só os do `CONTACT`.

## Fluxo de trabalho
Branch → build (`npm run build`) → PR → merge na `main` (squash) → Actions publica. Commits em inglês, convencional (`feat:`, `fix:`).
Se o clone local divergir: `git fetch && git reset --hard origin/main` (SVGs soltos na raiz são duplicatas de `public/brand/`).

## Pendências (do Erico)
Originais em alta resolução das imagens Pele Rara (hoje 600 px); protocolo vigente por escrito; documento do fabricante para vegano/cruelty-free/dermatologicamente testado e nº ANVISA; confirmar que o estudo descreve a plataforma BioCic®; preço/margem; autorização por escrito da Paula Carolina para o site; busca INPI "Tela Viva" (NCL 3 e 35); domínio próprio (então: `base: '/'`, canonical, og:image, robots); foto oficial do kit completo; e-mail no domínio próprio; CNAE varejista se houver venda ao consumidor.

## Próximos passos sugeridos (pedir "ok" antes)
1. Revisão visual: já conferida por screenshots (Chromium headless via Playwright Python + `vite preview`), que funciona mesmo quando o navegador do MCP bloqueia localhost.
2. (feito) imagens otimizadas; sobram `public/brand/emblema.*` como fonte de marca, fora das páginas.
3. Analytics sem cookie, só com decisão do Erico; hoje `data-track` não é lido por nada.
4. Depoimentos: só com acervo real autorizado (a seção foi removida na versão do flyer).
5. Depois: checkout próprio (Next/React, componentes já isolados em `init*`) — Tech Lead propõe antes.
