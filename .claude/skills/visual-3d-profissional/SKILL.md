---
name: visual-3d-profissional
description: Use quando Daniel pedir um app, site ou página com visual profissional, 3D ou 'tipo Figma', ou pedir para deixar um app existente mais bonito sem mudar o que ele faz.
---

# Visual 3D profissional

Objetivo: entregar apps e páginas com cara de estúdio de design, com um elemento 3D que ajuda a entender o conteúdo, **sem mudar o funcionamento** do app. Daniel é leigo em tecnologia: explique em português, passo a passo, e no fim peça feedback.

## Regra de ouro

O visual é uma camada por cima. Nunca altere lógica, dados, nomes de campos, rotas ou comportamento para caber no design. Se o app já existe, mude só HTML/CSS e acrescente o 3D; antes de terminar, confira que todas as funções continuam funcionando como antes.

## Passo 1: carregar as skills de apoio

1. **frontend-design** (direção estética, fontes, cores, layout), se estiver disponível.
2. **ui-ux-pro-max** (neste repositório): rode `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<tipo de app> <palavras>" --design-system` para escolher estilo, paleta e fontes, e use `--stack threejs` para o 3D.
3. **impeccable** (neste repositório): use as referências `polish`, `layout` e `typeset` para o acabamento final, e `critique` para revisar.
4. Se a página tiver gráficos ou painel, use também a skill **dataviz**, se disponível.

## Passo 2: plano em 6 linhas (antes do código)

Escreva no topo do CSS:
- VOZ: trabalho, dia a dia ou ocasião
- IDEIA: o objeto real do mundo do assunto que a página imita (ex.: mesa de clube de xadrez, prancheta cirúrgica)
- IMAGEM: a única cena 3D grande e o que ela mostra
- CORES: fundo, texto e 2 ou 3 cores de trabalho, tiradas do assunto
- FONTES: uma de título + uma de texto (Google Fonts)
- LAYOUT: como a primeira tela se divide no computador e no celular

## Passo 3: a cena 3D (Three.js)

- Biblioteca: Three.js com versão fixa (ex.: `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`). Para animações de interface, GSAP com versão fixa (ex.: `gsap/3.12.5`).
- O 3D precisa **mostrar o conteúdo** (tabuleiro com os lances, órgão com as estruturas, produto girando), nunca ser enfeite solto.
- Uma cena só por página, ocupando 35–55% da primeira tela.
- Luz: HemisphereLight suave + uma DirectionalLight com sombras suaves (PCFSoftShadowMap, mapa 1024).
- Materiais MeshStandardMaterial com roughness entre 0,3 e 0,6; nada de cores puras saturadas.
- Formas: LatheGeometry para objetos redondos, grupos de caixas para o resto; menos de 50 mil triângulos.
- Interação: arrastar para girar, com suavização (o valor anda 12% por quadro até o alvo). Em tela de toque, `touch-action: pan-y` para a página ainda rolar.
- Desempenho: `setPixelRatio(Math.min(devicePixelRatio, 2))`, tamanho por ResizeObserver, sem pós-processamento no celular.
- Acessibilidade: respeite `prefers-reduced-motion` e mostre uma mensagem simples se o WebGL não abrir; o conteúdo continua legível sem o 3D.

## Passo 4: acabamento profissional

- Títulos de 32 a 52 px, texto de 16 a 17 px, nada abaixo de 13 px.
- Botões com no mínimo 44 px de altura e estados de hover e foco visíveis.
- Funciona em 390 px de largura sem rolagem lateral; no celular a ordem é título, cena 3D, controles.
- Evite: emojis como ícones, gradiente roxo, tudo centralizado, sombras grandes e borradas, textos de enchimento.
- Conteúdo de exemplo escrito por completo, nunca "texto aqui".

## Passo 5: conferir antes de entregar

1. Tire um print no computador (1280 px) e no celular (390 px) com Playwright e olhe uma vez.
2. Confira o console sem erros.
3. Confira que as funções do app continuam iguais.
4. Corrija o que encontrar uma vez e entregue.

## Passo 6: entrega e feedback

Diga em 2 linhas o que mudou no visual e pergunte a Daniel uma coisa só, por exemplo: "As cores e o 3D ficaram do jeito que você queria, ou prefere mais claro?"
