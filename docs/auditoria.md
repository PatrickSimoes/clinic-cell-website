# Auditoria do site — 20/11/2026

Duas auditorias feitas em 20/11/2026 sobre o commit `13dd1da` ("Adiciona versão em espanhol e seção de avaliações"), que na data estava só na branch `main` local, 1 commit à frente do GitHub:

1. [Parte 1 — Revisão de código](#parte-1--revisão-de-código): arquitetura, React, build, segurança, performance, acessibilidade, deploy e testes.
2. [Parte 2 — SEO técnico e local](#parte-2--seo-técnico-e-local): rastreamento, renderização, on-page, SEO local, Schema.org, Core Web Vitals e robôs de IA.

Nenhum arquivo do projeto foi alterado durante as auditorias. Os testes que exigiam mudança (por exemplo, cadastrar uma avaliação sem permissão) rodaram numa cópia temporária.

## Situação em 22/11/2026

O texto abaixo é o retrato de 20/11/2026. Depois dele:

| Achado | Situação |
|---|---|
| Parte 1, B1 — avaliação sem permissão no JS e no repositório | **Corrigido:** o build falha com `permissao: false`, e o verify procura também no JavaScript publicado |
| Parte 1, C1 — QA não bloqueia a publicação | **Corrigido:** as conferências essenciais barram a publicação; as demais viram aviso |
| Parte 1, C2 — idioma lido do `<html lang>` | **Corrigido:** o React lê o `data-idioma` do `#root`, com teste no QA |
| Parte 1, C3 — html-validate fora da página em espanhol | **Corrigido** |
| Parte 1, C4 — foco no mapa com Shift+Tab | **Não se reproduziu** no Chrome completo do GitHub; acontece só no `chrome-headless-shell`. O teste é informativo |
| Parte 1, C5 — CI dependente do `configure-pages` | **Sem efeito** desde que o Pages foi ativado (20/11/2026) |
| Parte 1, C6 — deploy de qualquer branch; Actions por tag | Deploy **só da `main`** (corrigido). Fixar as Actions por SHA continua opcional |
| Parte 1, C7 — endereço do mapa não documentado | Em aberto: precisa do código "Compartilhar → Incorporar um mapa", que só sai pelo navegador |
| Parte 1, F — validador sem testes | **Corrigido:** `npm test`, com 47 testes, também no CI |
| Parte 2, C1 — site não publicado | **Resolvido:** publicado em 20/11/2026. Respostas conferidas: 200, 301 em `/es`, 404 real, http → https |
| Parte 2, A1 — endereço definitivo | Em aberto (decisão) |
| Parte 2, A2 — Perfil da Empresa | Em aberto (fora do código) |
| Parte 2, M1 — H1 genérico | Em aberto: precisa de texto aprovado |
| Parte 2, M2 — pouco conteúdo por serviço | Em aberto: precisa do texto do dono |
| Parte 2, M3 — Search Console e Bing | Em andamento: arquivo de verificação publicado; falta verificar e enviar o sitemap |
| Parte 1, C8 / Parte 2, B1 — title com 69 caracteres | **Corrigido:** "Conserto de Celular em São José dos Pinhais \| ClinicCell" (56) |
| Parte 2, B3 — INP e custo da hidratação | Hipótese: acompanhar os dados de campo |
| Parte 2, B4 e B5 — cache longo e `sameAs` | Em aberto: dependem do domínio próprio e das redes sociais |

**Severidades**
- **CRÍTICO:** risco real de segurança, perda de dados, indisponibilidade, ou algo que impede rastreamento ou indexação.
- **ALTO:** erro funcional relevante, ou algo que compromete significativamente o SEO técnico ou local.
- **MÉDIO:** problema de arquitetura, manutenção, performance ou acessibilidade, ou oportunidade importante de melhoria.
- **BAIXO:** melhoria incremental.

## Resumo para o proprietário

- O site está bem feito e não tem falhas de segurança.
- O Google e os robôs de IA conseguem ler tudo sem precisar rodar JavaScript, e os dados da loja estão certos e iguais em todo o site.
- **O site ainda não está no ar:** a publicação no GitHub não foi ativada.
- **Falta decidir o endereço definitivo** do site, de preferência um domínio próprio, antes de publicar e de colocá-lo no Perfil da Empresa no Google.
- **O Perfil da Empresa no Google** está com a categoria errada ("Loja de celulares"), sem site e sem avaliações. Para aparecer no mapa do Google, isso pesa mais que qualquer ajuste no site.
- **Antes de colocar a primeira avaliação de cliente no site:** uma avaliação marcada como "sem permissão" não aparece na tela, mas o nome e o texto do cliente ficam públicos mesmo assim. Hoje não há nenhuma avaliação, então ninguém foi exposto.

---

# Parte 1 — Revisão de código

## A. Resumo executivo

O código está organizado e coerente com a documentação, sem nenhuma falha de segurança que dê para explorar. O build sai igual toda vez e as verificações são amplas.

- **Nenhum achado crítico.**
- **Um achado ALTO, que ainda não aconteceu:** avaliações sem permissão vão para o JavaScript público e para o repositório, que é público (B1). A verificação do projeto diz que elas "não foram publicadas", o que é falso.

O maior risco é de ambiente, não de código:
- o GitHub Pages está desativado;
- a única execução do deploy falhou antes de rodar lint, build e verify;
- o último commit existia só no computador local.

**Comandos executados**

| Comando | Resultado |
|---|---|
| `npm run check` | "✓ Tudo certo, 2 aviso(s)" |
| `npm audit` | 0 vulnerabilidades (produção e desenvolvimento) |
| `npm outdated` | só `lucide-react` (1.76 → 1.77) |
| `npm run qa` | **175 ✓, 1 ✗** (ver C4) |
| build simulado num subcaminho do GitHub Pages | ✓ |
| dois builds seguidos, mesmo ambiente | 42 arquivos idênticos (build determinístico) |

**Limitação:** não havia Chrome completo no ambiente (WSL). O QA rodou no Chromium headless-shell, com as bibliotecas do sistema extraídas numa pasta temporária. O Lighthouse foi executado na [Parte 2](#7-performance-e-core-web-vitals-laboratório).

## B. Achados críticos e altos

Nenhum crítico.

### B1. Avaliação "sem permissão" é publicada no JS e no repositório, e o verify dá falso positivo

- **Severidade:** ALTO (o problema existe, mas ainda não aconteceu)
- **Onde:** [src/lib/avaliacoes.js:11](../src/lib/avaliacoes.js#L11), [src/content/avaliacoes.js:39](../src/content/avaliacoes.js#L39), [scripts/verify-dist.mjs:384-386](../scripts/verify-dist.mjs#L384-L386), [README.md:229](../README.md#L229)
- **Evidência:** numa cópia temporária, foi cadastrada `{ nome: 'Cliente Sem Permissao', texto: 'TEXTO-PRIVADO-SEM-AUTORIZACAO', permissao: false }` e rodados build e verify.
  - O HTML ficou limpo.
  - O `dist/assets/index-*.js` contém ``nome:`Cliente Sem Permissao`,texto:`TEXTO-PRIVADO-SEM-AUTORIZACAO`,origem:`whatsapp`,permissao:!1``.
  - O verify respondeu "✓ sem permissão, não publicada" e "✓ Tudo certo".
  - Além disso, a API do GitHub mostra o repositório como `public`. Ou seja, o próprio `avaliacoes.js` já expõe o dado assim que é enviado ao GitHub.
- **Cenário:** é o fluxo que a documentação ensina. O README diz que uma avaliação com `permissao: false` "não aparece". Basta cadastrar uma avaliação de WhatsApp enquanto se espera a autorização do cliente.
- **Impacto:** nome e texto de um cliente, muitas vezes tirados de conversa privada, ficam públicos sem consentimento, no GitHub e no JS do site. Isso é um problema de LGPD.
- **Correção:**
  1. Em `validar-site.js`, fazer qualquer avaliação com `permissao !== true` derrubar o build.
  2. No README e no cabeçalho de `avaliacoes.js`, avisar que avaliações pendentes ficam fora do repositório.
  3. No verify, procurar o texto das avaliações e das áreas não publicadas também em `dist/assets/*.js`.

  Filtrar só no build não basta, porque o repositório é público.
- **Risco da correção:** baixo. Muda uma regra documentada: `permissao: false` deixa de ser aceito. É preciso atualizar o README e o `docs/pendencias.md`.

## C. Achados médios e baixos

### C1. O QA no navegador não bloqueia a publicação, e a hidratação só é testada nele (MÉDIO)

- **Onde:** [.github/workflows/deploy.yml:80-85](../.github/workflows/deploy.yml#L80-L85), [src/main.jsx:23-27](../src/main.jsx#L23-L27)
- **Evidência:**
  - O passo de QA tem `continue-on-error: true`.
  - No `npm run dev` a página usa `createRoot`, não hidratação.
  - O verify não executa JavaScript.
- **Cenário:** uma diferença entre o HTML do build e o do navegador, uma regressão de foco no menu ou uma violação do axe passam pelo CI. O site é publicado mesmo assim.
- **Impacto:** o único teste de comportamento real não protege a produção.
- **Correção:** separar um núcleo bloqueante (erros de console e hidratação, rolagem horizontal, axe, links do WhatsApp) do resto, que continua informativo.
- **Risco da correção:** um teste instável pode travar um deploy. Vale ver o QA estável no runner antes de ligar o bloqueio.

### C2. O idioma da página no navegador vem de `<html lang>`, que outros programas podem mudar (MÉDIO, provocado só por simulação)

- **Onde:** [src/main.jsx:15](../src/main.jsx#L15), [src/content/idiomas.js:35](../src/content/idiomas.js#L35)
- **Evidência:** o JS da página foi segurado, o `lang` foi trocado e só então o JS foi liberado.
  - Em `/es/`, trocando para `lang="pt"`: o título principal virou "Seu celular merece cuidado especializado." e o WhatsApp passou a "Olá! Encontrei…", com o erro React #418.
  - Em `/`, trocando para `"es"`: aconteceu o inverso.
- **Cenário:** um tradutor automático ou uma extensão reescreve o `lang` antes do bundle rodar, por exemplo em rede lenta. Não foi reproduzido com um tradutor real; a chance é baixa.
- **Impacto:** a página inteira troca de idioma sozinha e as mensagens do WhatsApp saem no idioma errado.
- **Correção:** o prerender grava `data-idioma` no `#root`, do mesmo jeito que já faz com `data-page="404"` ([scripts/prerender.mjs:140](../scripts/prerender.mjs#L140)). O `main.jsx` passa a ler de lá.
- **Risco da correção:** baixo.

### C3. O html-validate não roda na página em espanhol (BAIXO)

- **Onde:** [package.json:16](../package.json#L16)
- **Evidência:** o comando só passa `dist/index.html` e `dist/404.html`. O README diz que o HTML das duas páginas é validado.
- **Situação na data:** rodado à mão em `dist/es/index.html`, o validador passou. É uma lacuna de cobertura, não um erro atual.
- **Correção:** incluir `dist/es/index.html` no comando.
- **Risco da correção:** nenhum.

### C4. Com Shift+Tab, o foco cai no mapa fora da tela (BAIXO, não confirmado no Chrome completo)

- **Onde:** [src/sections/Location.jsx:263-268](../src/sections/Location.jsx#L263-L268)
- **Evidência:** é a única falha do `qa`: "320 px com espaçamento 1.4.12: nenhum foco escondido… alvo IFRAME, topo −373". Medição à parte, voltando com Shift+Tab da primeira pergunta das Dúvidas:

  | Tela | Topo do mapa | Base do mapa | Resultado |
  |---|---|---|---|
  | 320 × 640, com espaçamento 1.4.12 | −373 | −53 | totalmente fora da tela |
  | 320 × 640, sem espaçamento | −274 | 46 | atrás do header fixo |
  | 390 × 844 | −175 | 145 | parcialmente visível |

  Com Tab para a frente, o mapa fica visível.
- **Cenário:** navegação por teclado no celular.
- **Impacto:** se o problema se confirmar no Chrome completo, falha o critério WCAG 2.4.11 (foco não encoberto). O CI usa `google-chrome`, então o log da primeira execução completa responde.
- **Correção:** `onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest' })}` no iframe.
- **Risco da correção:** baixo.

### C5. As verificações do CI dependem do `configure-pages` (BAIXO)

- **Onde:** [.github/workflows/deploy.yml:47-49](../.github/workflows/deploy.yml#L47-L49)
- **Evidência:** na execução do commit `8964296`, o passo "Configurar GitHub Pages" falhou e os passos 5 a 11 (lint, build, verify, QA) foram pulados.
- **Impacto:** até a data, o CI nunca validou o código. Em pull requests, as verificações dependem da configuração do Pages, mesmo sem precisar da URL.
- **Correção:** em pull requests, pular o `configure-pages` e usar um `SITE_URL` fixo.
- **Risco da correção:** baixo.

### C6. O deploy aceita qualquer branch e as Actions são fixadas por tag (BAIXO)

- **Onde:** [.github/workflows/deploy.yml:96](../.github/workflows/deploy.yml#L96), linhas 35, 40, 49, 89 e 112
- **Evidência:**
  - O job de deploy só exclui `pull_request`. Um `workflow_dispatch` disparado em outra branch tenta publicar.
  - A única barreira seria a regra de branches do ambiente `github-pages`, que não pôde ser conferida porque o Pages estava desligado.
  - As Actions (`actions/*@vN`) são fixadas por tag, num job que tem `id-token: write`.
- **Correção:** acrescentar `github.ref == 'refs/heads/main'` à condição do deploy. Fixar as Actions por SHA é opcional, e o Dependabot mantém os SHAs atualizados.
- **Risco da correção:** baixo.

### C7. O mapa usa um endereço do Google que não é documentado (BAIXO)

- **Onde:** [src/lib/contact.js:48](../src/lib/contact.js#L48)
- **Evidência:** `maps.google.com/maps?cid=…&output=embed` é um formato antigo. O verify só confere o formato da URL, não se o mapa funciona.
- **Impacto:** se o Google desligar esse formato, a caixa do mapa mostra erro. O botão "Abrir no Google Maps" continua funcionando.
- **Correção:** usar o código de "Compartilhar → Incorporar um mapa" (`google.com/maps/embed?pb=…`) ou a Maps Embed API.
- **Risco da correção:** baixo.

### C8. O título da página tem 69 caracteres (BAIXO, SEO)

Detalhado na Parte 2, achado [B1](#9-problemas-por-severidade).

## D. Avaliação arquitetural

**Bem feito:**
- Os dados ficam numa fonte única (`config/` e `content/`). A mesma validação roda no dev, no build e no verify.
- A separação entre o que roda no build e o que vai ao navegador está clara: `head.js` e `structured-data.js` só existem no bundle de pré-renderização.
- O ano é hidratado do jeito certo, com `useSyncExternalStore` e `getServerSnapshot`.
- Os efeitos limpam o que criam: listeners, IntersectionObserver, ResizeObserver e `requestAnimationFrame`.
- O menu modal está correto: `inert` no resto da página, devolução do foco, Esc e `CloseWatcher`.
- Não há `dangerouslySetInnerHTML`. O JSON-LD escapa `<`, os atributos são escapados, as URLs usam `encodeURIComponent` e os links externos têm `noopener noreferrer`.

**Merece atenção:**
- São 86 KB gzip de JS (288 KB sem compressão) para hidratar a página inteira. A interatividade real é pequena: menu, copiar endereço, mapa sob demanda, barra do WhatsApp e ano. É o custo do React, que foi decisão do projeto, e migrar não é recomendado. Se o INP em celular fraco virar preocupação, vale medir antes de mexer.
- A regra "publicar só o confirmado" é aplicada na renderização, não no que vai para o pacote JS (ver B1).
- O `qa-browser.mjs` tem 1.005 linhas num arquivo só. É questão de manutenção, não de defeito.

## E. Avaliação de produção

- **Não está no ar.** A API pública do GitHub mostrava `has_pages: false`, e o `main` local estava 1 commit à frente do `origin` (`13dd1da`).
- **Build:** o build simulado em subcaminho (`SITE_URL=https://patricksimoes.github.io`, `BASE_PATH=/clinic-cell-website/`) passou no verify, com 2 avisos esperados: título longo e robots.txt num subcaminho.
- **Execução no navegador:** nenhuma requisição a terceiros na abertura da página (QA ✓). O mapa só carrega perto da seção.
- **Dependências:** 0 vulnerabilidades. Só o `lucide-react` está desatualizado, numa versão menor.
- **Republicação anual:** está correta. O `workflow_dispatch` com `GITHUB_TOKEN` pode disparar o deploy, e o cron das 06:23 UTC cai às 03:23 de Brasília.
- **Operação:** o link `wa.me/554195079359`, sem o 9, é a conversão principal do site. Precisa do teste no celular (pendência 1) antes de divulgar o site.

## F. Cobertura de testes

| Script | O que valida de fato | O que deixa passar |
|---|---|---|
| `lint` | Regras do ESLint, hooks e react-refresh | Comportamento em execução |
| `build` | Dados de entrada (`validar-site`), com mensagens claras | — |
| `verify` | Cerca de 200 conferências no HTML estático | Compara o HTML com os mesmos módulos que o geraram: pega quebra do processo, não erro de conteúdo. Não executa JS. Falso positivo em B1. Não passa o html-validate em `/es/` (C3) |
| `qa` | Única cobertura de comportamento real | Não bloqueia no CI (C1) |
| `lighthouse` | Desempenho, acessibilidade, boas práticas, SEO | Não roda no CI |

Também falta:
- **Testes unitários:** não há nenhum para `validar-site.js` (272 linhas) nem para as funções de `contact.js` (`formatDays`, `semNonoDigito`). Um erro nelas enfraquece os bloqueios sem ninguém perceber. Alguns testes com `node:test` resolvem, sem dependência nova.
- **Nunca testados:** a hidratação com o idioma alterado (C2) e o conteúdo do pacote JS (B1).

## G. Plano de correção

1. **Operacional:** ativar o Pages (Settings → Pages → GitHub Actions), enviar o `13dd1da` e acompanhar a execução completa. O log do QA confirma ou descarta o C4. Fazer isso depois de decidir o endereço (Parte 2, A1).
2. Testar o link do WhatsApp num celular.
3. **B1, antes de cadastrar a primeira avaliação:** bloquear no build, atualizar a documentação e fazer o verify procurar no JS.
4. **C3 e C6:** uma linha cada.
5. **C1:** tornar bloqueante o núcleo do QA. Depende do passo 1, para ver o QA estável no runner.
6. **C2:** ler o idioma de `data-idioma`.
7. **C5**, depois **C4** (se confirmado), depois **C7** e **C8**, e por fim os testes unitários do validador.

## H. Parecer

- **O projeto está tecnicamente saudável?** Sim.
- **Está pronto para produção?** O código está. O ambiente não: o Pages está desativado, o commit não foi enviado e o número do WhatsApp não foi testado no celular.
- **Existe algum risco que impeça a publicação?** No código, nenhum. Os impedimentos são de configuração (Pages) e de dado da loja (WhatsApp).
- **O que corrigir antes do deploy?** No código, nada é obrigatório. C3 e C6 custam pouco e podem ir junto com o primeiro deploy. B1 é obrigatório antes de cadastrar a primeira avaliação, mas não antes do deploy, porque a lista de avaliações está vazia.

---

# Parte 2 — SEO técnico e local

## 1. Resumo executivo

**Como foi feita.** Como o site não estava publicado, foi auditado o build simulado do GitHub Actions, no endereço `https://patricksimoes.github.io/clinic-cell-website/`.

| Teste | Resultado |
|---|---|
| `npm ci` → `lint` → `build` → `verify` (cópia limpa, fora do projeto) | Tudo passou; verify "✓ Tudo certo, 2 aviso(s)" |
| `npm run lighthouse` (servidor local, mesmo build) | Celular: desempenho 98, acessibilidade, boas práticas e SEO 100. Computador: 100 em tudo |
| Vocabulário oficial do Schema.org (conferência por script) | 185 pares tipo→propriedade, 0 problemas (pt e es) |
| validator.schema.org (JSON-LD enviado como código) | 0 erros, 0 avisos |
| URL pública | **404**; a API do GitHub mostrava `has_pages: false` |

**Não executados:**
- **Rich Results Test:** não tem API e precisa de URL pública ou de colar o código no navegador.
- **PageSpeed Insights:** precisa de URL pública.
- **Search Console:** sem acesso.
- **Dados de campo (CrUX):** o site não estava no ar.

**Conclusão:**
- **Implementação:** correta. O HTML gerado no build é completo, os metadados batem entre si, o hreflang é recíproco, o JSON-LD é válido e corresponde ao que está visível na página.
- **O que impede resultado:** não é código. O site não foi publicado, o domínio não foi decidido e o Perfil no Google está mal configurado.

## 2. Rastreamento e indexação

| Item | Estado | Evidência |
|---|---|---|
| URL pública | ✗ não existe | `curl` → 404; Pages desativado |
| robots.txt | ✓ gerado; **ignorado no subcaminho** | `Allow: /` e `Sitemap:` correto. Os robôs só leem `/robots.txt` na raiz do host, e `patricksimoes.github.io/robots.txt` dá 404, o que equivale a nenhum bloqueio. Por isso o sitemap não será descoberto pelo robots.txt |
| sitemap.xml | ✓ | 2 URLs (pt, es), cada uma com alternativas `pt-BR`, `es` e `x-default`, dentro do caminho do sitemap |
| canonical | ✓ | Absoluto, em https, aponta para a própria página. É igual a `og:url`, ao `<loc>` do sitemap e a `WebPage.url` |
| meta robots | ✓ | Páginas iniciais: `index, follow, max-image-preview:large`. 404: `noindex, follow`, sem canonical |
| Assets | ✓ | Todo `src`/`href`/`srcset` das 3 páginas aponta para um arquivo que existe no `dist` |
| Lighthouse SEO | ✓ 100 | Passaram is-crawlable, canonical, hreflang, crawlable-anchors, link-text e image-alt. `robots-txt` saiu como "não aplicável" (subcaminho) |
| Códigos HTTP e redirecionamentos | **Hipótese** | O esperado no GitHub Pages: 404 real em `404.html`, `/es` → 301 → `/es/`, http → https. Conferir com `curl -I` depois de publicar |

## 3. Renderização (SSR do build e pré-renderização)

- **HTML inicial completo:** cerca de 730 palavras visíveis por página sem executar JS. Estão lá o H1, os títulos de seção, os 25 serviços em ordem, as respostas das Dúvidas (dentro de `<details>`, presentes no HTML), o endereço, o telefone e o horário.
- **Links de verdade:** `<a href>`. São 28 âncoras internas, 1 link para a outra língua, 22 de WhatsApp e 6 externos.
- **JSON-LD:** um bloco por página, no `<head>`, com `<` escapado.
- **O que depende só de JS:** o mapa (iframe sem `src` no HTML) e o "Copiar endereço". Nenhum dos dois pesa para SEO: o endereço está em texto e o link do Maps é um link comum.
- **Diferença entre o HTML do build e a hidratação:** nenhuma no carregamento normal. O QA da Parte 1 deu 0 erros de console nos dois idiomas. A única divergência conhecida exige alterar o `<html lang>` antes da hidratação (Parte 1, C2), e o Googlebot não faz isso.
- **Robôs de IA:** a maioria não executa JS. Aqui isso não importa, porque o HTML já chega completo.

## 4. SEO on-page

| | Português | Espanhol |
|---|---|---|
| title | 69 caracteres (o verify avisa) | 60 |
| description | 151 | 148 |
| H1 | "Seu celular merece cuidado especializado." | "Tu celular merece un cuidado especializado." |
| H2 com intenção local | "Conserto de celular em São José dos Pinhais", "Assistência técnica de celular no bairro Iná" | equivalentes |

- **Títulos:** hierarquia sem saltos, com um único H1.
- **Imagens:**
  - As logos têm `alt`.
  - As ilustrações das áreas têm `alt=""`. Está correto, porque são decorativas.
  - `og:image` tem 1200 × 630 e 62 KB, com versão na URL.
  - `twitter:card` é `summary_large_image`. Título e descrição do Twitter herdam do Open Graph, o que é normal.
- **Idioma:**
  - `lang`, hreflang recíproco e `x-default` → português.
  - `og:locale` é `pt_BR` / `es_LA`.
- **Conteúdo:** específico, sem nada inventado. Não promete prazo, preço nem "peças originais".

## 5. SEO local

**NAP (nome, endereço, telefone):**

| Campo | Dado informado | Página | JSON-LD | Perfil no Google (docs/pendencias.md, 19/11; não verificado nesta auditoria) |
|---|---|---|---|---|
| Nome | ClinicCell / Clinic Cell | ✓ | `name` e `alternateName` | ClinicCell |
| Endereço | R. Anneliese Gellert Krigsner, 2884, Iná | ✓ | `streetAddress` com o bairro | **"R Annelise Gellert krisgner 2884"** ✗ grafia diferente |
| CEP, cidade, UF | 83065-470, São José dos Pinhais, PR | ✓ | ✓ | ✓ |
| Telefone | (41) 99507-9359 | ✓ | `+55 41 99507-9359` | ✓ |
| Horário | Seg–sex 9h–19h, sáb 9h–16h | ✓ | `OpeningHoursSpecification` ✓ | — |

- **Código × dados informados:** nenhuma divergência.
- **Divergência já conhecida:** o link do WhatsApp usa `554195079359`, sem o 9 (pendência 1). Não afeta o NAP, mas afeta a conversão. Precisa do teste no celular.

**Cobertura das buscas analisadas:**

| Busca | Onde o site cobre | Profundidade |
|---|---|---|
| assistência técnica de celular em São José dos Pinhais | title, subtítulo do topo, rodapé, H2 da Localização | Boa |
| conserto de celular no bairro Iná | description, H2 de Serviços, H2 da Localização, endereço | Boa |
| troca de tela em São José dos Pinhais | description, item "Troca de tela / display", pergunta sobre o vidro | Só um item de lista |
| assistência técnica iPhone em São José dos Pinhais | destaque "iPhone e Android", pergunta sobre marcas, descrição no JSON-LD | Mínima |
| troca de bateria em São José dos Pinhais | description, item "Troca de bateria" | Só um item de lista |

No pacote local (o mapa), o Google pesa relevância, distância e proeminência, e a maior parte vem do Perfil da Empresa: categoria, avaliações e dados. O site reforça, mas não substitui o Perfil. Não dá para prometer posição.

## 6. Schema.org

O grafo tem três nós ligados: `LocalBusiness` (`#empresa`) ← `WebSite` (`#site`, como `publisher`) ← `WebPage` (`#pagina`, com `isPartOf` e `about`).

1. **Tipo do negócio:** `LocalBusiness` está correto. Não existe tipo para conserto de celular. `MobilePhoneStore` significa loja que vende aparelhos, o que não está confirmado. Como `LocalBusiness` já é subtipo de `Organization` e de `Place`, um nó `Organization` separado só duplicaria a entidade.
2. **Atributos válidos:** conferidos contra o vocabulário oficial (3.256 termos). Os 185 pares tipo→propriedade são válidos, as faixas também, e nada está obsoleto. O validator.schema.org deu 0 erros e 0 avisos.
3. **Igual ao conteúdo visível:** nome, endereço, telefone, horário, descrição (desde 2011, 90 dias, marcas, Iná) e as 5 áreas com os 25 serviços estão todos visíveis. O verify confere áreas e serviços.
4. **Propriedades incompatíveis:** nenhuma. Também não há `AggregateRating` nem `Review`, o que está certo: avaliações publicadas pelo próprio negócio não ganham estrelas.
5. **Duplicações:** o telefone aparece em `LocalBusiness` e em `ContactPoint`, com o mesmo valor, o que é válido. Os 25 `Service` repetem `areaServed` e `provider`. É válido, só verboso (cerca de 7 KB).
6. **Identificadores estáveis:** os `@id` são derivados de `siteUrl` e iguais nos dois idiomas. Ficam estáveis enquanto o domínio não mudar. Trocar de domínio troca todos (ver A1).
7. **Serviços estruturados = publicados:** sim.

**Validação no Schema.org × resultado enriquecido no Google:**
- **O validator.schema.org** só diz se os tipos e propriedades existem e combinam. Não diz nada sobre o Google.
- **O Rich Results Test** confere apenas os recursos que o Google suporta. Para `LocalBusiness`, os campos obrigatórios são `name` e `address` (presentes). Entre os recomendados, `geo`, `openingHoursSpecification`, `telephone` e `url` estão presentes. `priceRange` falta, e não deve entrar sem confirmação.
- **Estar elegível não garante exibição.** O Google decide de forma algorítmica, e o painel da empresa vem principalmente do Perfil.

## 7. Performance e Core Web Vitals (laboratório)

| Perfil | Desempenho | LCP | CLS | TBT | FCP |
|---|---|---|---|---|---|
| Celular | 98 | 0,8 s | 0 | 150 ms | 0,8 s |
| Computador | 100 | 0,3 s | 0 | 0 ms | 0,3 s |

No celular:
- O elemento de LCP é o texto do H1, com 193 ms de atraso de renderização.
- Peso total: 167 KiB.
- JavaScript: 88 KB transferidos, com cerca de 41 KB sem uso no carregamento (estimativa).
- Thread principal: estilo e layout 372 ms, execução de script 196 ms.

O que as otimizações entregam:
- **CSS embutido:** elimina a requisição que bloquearia a renderização (auditoria correspondente ✓). O custo é o HTML maior: 102 KB sem compressão, cerca de 19 KB com gzip.
- **Preload da DM Sans:** acerta o alvo, porque o LCP é o texto do H1.
- **Fontes de reserva com métricas ajustadas:** CLS 0 confirmado.
- **Imagens das áreas com lazy loading e mapa só perto da seção:** nenhuma requisição a terceiros na abertura.
- **Custo principal:** a hidratação da página inteira. O INP não é medível em laboratório; o TBT é só uma aproximação.

Limitações desta medição:
- Servidor local, sem a latência da CDN.
- Throttling simulado.
- Chromium headless-shell no WSL.
- Sem dados de campo. Sites com pouco tráfego muitas vezes nunca chegam a ter CrUX.

O cache do GitHub Pages é de 10 minutos para todos os arquivos, inclusive os que têm hash no nome. O README já documenta isso. Os relatórios do Lighthouse foram gerados localmente e não estão versionados.

## 8. Robôs de IA

- **Acesso:** o `robots.txt` libera tudo, e a raiz do host dá 404. Ou seja, nenhum bloqueio para os robôs de IA (GPTBot, PerplexityBot, Google-Extended, os da Anthropic etc.). O conteúdo é público, sem login.
- **Clareza:**
  - O HTML é semântico: `header`, `nav`, `main`, `section`, `footer`, `address`, ficha em `dl`, Dúvidas em `details`.
  - Os fatos aparecem em frases curtas.
  - O JSON-LD tem `@id` estável e o NAP é consistente.
- **Ruído pequeno:** "(abre em nova aba)" aparece 20 vezes, e "Copiado" e "Falha ao copiar" estão sempre no texto do HTML.
- **Indexação no Google ≠ acesso de IA:**
  - **Google:** o Googlebot indexa a Busca, e as Visões Gerais com IA usam esse índice. O `Google-Extended` controla só o uso do conteúdo pelo Gemini e não afeta a Busca.
  - **OpenAI:** `OAI-SearchBot` (busca) é diferente de `GPTBot` (treino).
  - **Anthropic:** os robôs de busca e de pedidos do usuário são separados do robô de treino.
  - **Bing:** alguns assistentes usam o índice do Bing, então vale cadastrar o site no Bing Webmaster Tools.
- **llms.txt:** **não recomendado agora.**
  - É uma proposta de 2024, não um padrão, e o Google disse publicamente que não usa.
  - Não há evidência pública de ganho de visibilidade.
  - A convenção espera o arquivo na raiz do host, e num subcaminho ele ficaria fora dela.
  - Num site de uma página, com HTML e JSON-LD completos, ele só duplicaria conteúdo que precisaria ser mantido em sincronia.
  - O sitemap já basta como arquivo de descoberta.

## 9. Problemas por severidade

**CRÍTICO**
- **C1. Site não publicado** [comprovado]
  - Onde: configuração do repositório; [.github/workflows/deploy.yml:47-49](../.github/workflows/deploy.yml#L47-L49).
  - Evidência: a URL dá 404, a API mostra `has_pages: false` e a única execução do deploy falhou em "Configurar GitHub Pages".
  - Impacto: nenhuma indexação possível.
  - Correção: ativar o Pages (fonte: GitHub Actions) e enviar o commit `13dd1da`. Fazer isso **depois** de decidir A1.

**ALTO**
- **A1. Endereço definitivo não decidido** [comprovado pela documentação do Google e pelo estado na data]
  - Onde: [docs/pendencias.md](pendencias.md) (item 3). O código não precisa mudar ([scripts/deploy-env.mjs](../scripts/deploy-env.mjs)).
  - Evidência num subcaminho do github.io:
    - O Google usa um favicon por host. Seria o de `patricksimoes.github.io`, cuja raiz dá 404, então apareceria um ícone genérico.
    - O nome do site só vale no nível de domínio ou subdomínio. Apareceria "patricksimoes.github.io", e o `WebSite.alternateName` seria ignorado.
    - O `robots.txt` da raiz fica fora do controle do projeto.
    - Canonical, `@id`, sitemap e hreflang ficam todos presos a esse endereço.
  - Impacto: a marca aparece mal na busca, e trocar depois obriga a atualizar o Perfil e as citações. Mesmo com o GitHub redirecionando para o domínio novo, os sinais demoram a consolidar.
  - Correção: domínio próprio antes de publicar e antes de cadastrar o site no Perfil, ou um repositório `<conta>.github.io`.
- **A2. Perfil da Empresa mal configurado** [documentado no repositório, não verificado nesta auditoria]
  - Onde: [docs/pendencias.md](pendencias.md) (itens 4 e 5).
  - Evidência: categoria principal "Loja de celulares", nenhum site, nenhuma avaliação, endereço com grafia diferente.
  - Impacto: a categoria é um dos sinais mais fortes de relevância no pacote local, e a atual descreve venda, não conserto.
  - Correção: categoria principal de conserto de celulares, site preenchido, grafia corrigida e pedidos de avaliação (o link já está no site).

**MÉDIO**
- **M1. H1 genérico** [recomendação]
  - Onde: [src/content/textos.js:80](../src/content/textos.js#L80), mais o equivalente em `textos.es.js`.
  - Evidência: o H1 não traz serviço nem local. Essa informação fica num `<p>` acima ([textos.js:79](../src/content/textos.js#L79)) e no parágrafo seguinte.
  - Impacto: moderado, porque o title e os H2 já carregam o tema.
  - Correção: um H1 descritivo, por exemplo "Assistência técnica de celulares no Iná, em São José dos Pinhais", com o slogan como subtítulo. É decisão de conteúdo e não tem efeito garantido.
- **M2. Pouco conteúdo por serviço** [recomendação]
  - Onde: [src/content/servicos.js](../src/content/servicos.js).
  - Evidência: os 25 serviços são itens de uma linha. "Troca de tela", "troca de bateria" e "iPhone" não têm texto próprio.
  - Impacto: em buscas por um serviço específico, concorrentes com páginas dedicadas tendem a ter mais conteúdo relevante.
  - Correção: primeiro, uma descrição curta por área, confirmada pelo dono (o que inclui, marcas), sem prazo nem preço. Depois, páginas próprias só para 2 ou 3 serviços de maior procura, e só com conteúdo real. **Não** criar 25 páginas finas.
- **M3. Search Console e Bing não configurados** [recomendação operacional]
  - Evidência: no subcaminho o `robots.txt` não é lido, então o sitemap precisa ser enviado à mão (o verify já avisa).
  - Correção: depois de publicar, configurar o Search Console, enviar o sitemap, usar a Inspeção de URL para ver como o Google renderiza e cadastrar no Bing Webmaster Tools.

**BAIXO**
- **B1. Title em português com 69 caracteres** [comprovado]
  - Onde: [src/content/seo.js:12](../src/content/seo.js#L12).
  - Impacto: no celular, "Pinhais" tende a ser cortado.
  - Correção: algo como "Conserto de Celular em São José dos Pinhais | ClinicCell" (56 caracteres). O Google reescreve títulos com frequência, então o efeito é limitado.
- **B2. Textos de interface no HTML** [comprovado, aceitável]
  - Onde: [src/components/ExternalLink.jsx:19](../src/components/ExternalLink.jsx#L19) e [src/sections/Location.jsx:228-230](../src/sections/Location.jsx#L228-L230).
  - Impacto: mínimo.
  - Correção: manter. A acessibilidade e a ausência de "pulo" no layout valem mais.
- **B3. INP e custo da hidratação** [hipótese]
  - Evidência: TBT de 150 ms simulado e cerca de 41 KB de JS sem uso no carregamento.
  - Correção: só agir se os dados de campo mostrarem problema.
- **B4. Cache de 10 minutos para arquivos com hash** [comprovado, já documentado]
  - Correção: opcional, Cloudflare com domínio próprio.
- **B5. `sameAs` vazio** [recomendação]
  - Onde: [src/lib/structured-data.js:97](../src/lib/structured-data.js#L97).
  - Correção: os perfis oficiais entram sozinhos quando forem confirmados (pendência 13).

## 10. Plano priorizado

1. Decidir o endereço (A1).
2. Publicar (C1) e conferir no ar com `curl -I`: 200 nas páginas, 404 real e 301 em `/es`.
3. Rodar Rich Results Test, PageSpeed Insights e a Inspeção de URL com a URL pública.
4. Search Console com o sitemap, e Bing Webmaster Tools (M3).
5. Perfil da Empresa (A2).
6. Testar o link do WhatsApp num celular.
7. Ajustes na página: title (B1) e H1 (M1).
8. Conteúdo por serviço com material do dono (M2).
9. Acompanhar os Core Web Vitals de campo (B3) e preencher `sameAs` quando houver perfis (B5).

## 11. Parecer

- **A implementação de SEO está pronta para publicação?** Sim. O site é legível sem JS, os metadados e o hreflang estão coerentes, o JSON-LD é válido no vocabulário e no validador, e o Lighthouse dá SEO 100.
- **Pode publicar já?** O recomendado é publicar só depois de decidir o endereço definitivo (A1). Publicar em github.io e migrar depois é possível, mas custa.
- **Situação na data:** não publicado (C1). Nada é indexável até o Pages ser ativado.
