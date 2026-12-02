# Operação LGPD — O Escritório

Jogo 3D educativo sobre a **Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018)**, ambientado na **Prefeitura Municipal do Jaboatão dos Guararapes**. O jogador assume a missão de fortalecer a cultura de proteção de dados da equipe, à luz da LGPD e da Política Municipal de Proteção de Dados Pessoais (Decreto nº 79/2023, alterado pelo Decreto nº 129/2025).

A fachada 3D é inspirada na sede atual (revestimento azul, entrada envidraçada com marquise, mastros, rampa e muro baixo), sem reproduzir logotipos; a bandeira municipal aparece simplificada, sem brasão. Os personagens e as situações são fictícios. O jogo é material de capacitação e não é um canal oficial da Prefeitura.

## Como rodar

```bash
npm install
npm run dev            # servidor de desenvolvimento (http://localhost:5173)
npm run build          # gera dist/ para qualquer hospedagem estática
npm run build:single   # gera dist-single/index.html, um único arquivo que abre offline
```

Adicione `?debug` ao endereço para expor ganchos de teste em `window.__lgpd`.

## Controles

| Ação | Teclado / mouse | Toque |
|---|---|---|
| Andar | WASD ou setas (Shift para andar mais rápido) | Joystick virtual |
| Interagir / avançar diálogo | E, Enter ou Espaço | Botão amarelo |
| Escolher resposta | 1, 2, 3 ou clique | Toque |
| Girar câmera / zoom | Arrastar com o mouse / roda | Arrastar |
| Missões / Guia LGPD / Menu | J / G / Esc | Botões no topo |

## Tecnologia

- **Three.js** + **React Three Fiber** + **Drei** (renderização 3D, etiquetas HTML no mundo)
- **React 18** para menus, HUD, diálogos e minijogos
- **Zustand** para o estado do jogo; **LocalStorage** para progresso e preferências
- **TypeScript** + **Vite**

Nenhum recurso é carregado de URLs externas: pisos, telas, placas e sons são gerados localmente (canvas e Web Audio), e a fonte Nunito é empacotada.

## Estrutura

```
src/
  main.tsx, debug.ts, styles.css
  ui/                      Interface React (menu, HUD, diálogo, modais, minijogos, certificado)
  game/
    store.ts               Estado global, salvamento, maturidade e pontuação
    data/                  Conteúdo: npcs, missões, diálogos, minijogos, Guia LGPD, objetos
    world/                 Planta (salas, paredes, portas), móveis, colisão, navegação A*
    characters/            Personagens: esqueleto, malha, animações, AnimationMixer, manifesto GLB
    art/                   Construtor de malhas, modelos de móveis, texturas procedurais
    entities/              Jogador, cérebro dos NPCs (rotinas), componentes dos personagens
    scene/                 Escritório 3D, objetos interativos, câmera, marcadores, confete
    systems/               Diálogos, entrada, alvos de missão, sons, barramento de eventos
```

## Personagens e animações

Os 14 personagens (10 funcionários e cidadãos + 4 aparências do jogador) são pessoas realistas da
**Microsoft Rocketbox Avatar Library** (licença MIT), a mesma biblioteca usada pelo Avatar Studio.
Cada um tem esqueleto completo, rosto com expressões (piscar, fala, sorriso, preocupação) e roupas de escritório.

As animações são **captura de movimento real** da própria Rocketbox, numa biblioteca por sexo
(`anims-m.glb`, `anims-f.glb`) compartilhada por todos os personagens, tocadas por `THREE.AnimationMixer`
com transições suaves: repouso, caminhada, sentado, trabalhando no computador (com digitação),
conversa (em pé e sentado), aceno, apresentação/apontar, comemoração, preocupação, manuseio de documentos
e uso de celular (com o aparelho na mão).

| Personagem | Avatar Rocketbox |
|---|---|
| Carol | Business_Female_04 (Avatar Studio: Sophia) |
| Juliana | Business_Female_01 (Avatar Studio: Aisha) |
| Patrícia | Female_Adult_11 |
| Fernanda | Business_Female_02 |
| Dona Cida | Female_Adult_02 |
| Carlos | Business_Male_06 (Avatar Studio: Arjun) |
| Marcos | Male_Adult_03 |
| Roberto | Male_Adult_13 |
| Lucas | Male_Adult_02 (Avatar Studio: Noah) |
| Seu Antônio | Male_Adult_14 |
| Jogador 1–4 | Male_Adult_08, Female_Adult_05, Business_Male_05, Female_Adult_03 |

### Regerar ou trocar personagens

`tools/characters/build-characters.mjs` converte os FBX da Rocketbox em GLB otimizados (texturas WebP,
malhas com meshopt, só as expressões faciais usadas) e monta as bibliotecas de animação. Precisa do
repositório da Rocketbox e de `npm i fbx2gltf @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer`
(e Python com Pillow). Para trocar alguém, mude o avatar na lista `CAST`, rode o script e copie os arquivos para `src/assets/models/`.

Créditos e licença completos em `THIRD_PARTY_NOTICES.md`.

## Desempenho

- Personagens com 6.700–9.200 triângulos e cerca de 250–500 KB cada; todos carregados uma vez, com barra de progresso.
- Móveis estáticos mesclados em poucas malhas com cores por vértice (poucas chamadas de desenho).
- Telas de computador como `InstancedMesh` com uma textura compartilhada.
- Uma luz direcional com sombras; o modo gráfico "Leve" desliga sombras e reduz a resolução.
- Paredes e decorações entre a câmera e o jogador ficam translúcidas automaticamente.

## Conteúdo educativo

15 missões (13 principais + abertura + treinamento final), 22 perguntas em diálogo (6 delas dilemas sem resposta óbvia), 7 minijogos e 16 fichas no Guia LGPD (incluindo a regulamentação municipal: Decretos nº 79/2023 e 129/2025, Lei Municipal de Acesso à Informação nº 853/2013 e Decreto nº 63/2018, CPAD e Ouvidoria Geral do Município), cobrindo: dado pessoal e sensível, princípios (finalidade, adequação, necessidade, segurança), direitos do titular, encarregado, LGPD no poder público (art. 23), convivência com a Lei de Acesso à Informação, incidentes de segurança e como reportá-los pelo canal interno encarregado.lgpd@jaboatao.pe.gov.br (art. 48 e Resolução CD/ANPD nº 15/2024), senhas, mesa limpa e descarte de documentos (Lei nº 8.159/1991).

O conteúdo é de conscientização e não substitui orientação jurídica. Confira sempre o texto oficial da lei e as orientações da ANPD.

### Pontuação

Cada pergunta tem uma resposta melhor (100 pontos, ou 40 depois de um erro), respostas aceitáveis porém incompletas (60, ou 30 depois de um erro; o jogo avança e explica o que faltou) e respostas erradas, que pedem nova tentativa. As alternativas erradas são escolhas que um servidor de boa-fé faria, para provocar reflexão em vez de eliminação óbvia.
