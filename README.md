# gu-onco-calc

Calculadora web pessoal de apoio à decisão em **uro-oncologia**. V1 cobre **próstata**.

> ⚠️ **Ferramenta de apoio à decisão clínica — não substitui julgamento médico.** Nenhuma das coortes de origem é brasileira. Uso pessoal.

## Conteúdo (V1 — próstata)

1. **Nomograma MSKCC pré-prostatectomia radical** — probabilidade de doença órgão-confinada, extensão extraprostática, invasão de vesícula seminal e comprometimento linfonodal.
2. **PSA doubling time (PSADT) e velocidade de PSA**.
3. **Grupo de risco** — D'Amico (1998) e NCCN (v1.2025) lado a lado.

As fontes primárias, coortes e limitações estão documentadas na aba **Fontes** do app e em [`docs/FONTES.md`](docs/FONTES.md).

## Características técnicas

- 100% estático: HTML/CSS/JavaScript puro. **Sem build step**, sem backend, sem dependências externas, sem chamadas de rede, sem analytics.
- **Privacidade:** nenhum dado de paciente é armazenado (sem cookies, `localStorage` ou `sessionStorage`). Todo cálculo ocorre em memória e é descartado ao recarregar/fechar.
- **Mobile-first** e instalável como PWA (funciona offline após o primeiro carregamento, via `sw.js`).

## Estrutura

```
index.html              Página única com abas
css/style.css           Estilos (mobile-first, tema claro/escuro)
js/app.js               Navegação, disclaimer, registro do service worker
js/mskcc.js             Nomograma MSKCC (coeficientes embutidos)
js/psadt.js             PSADT / velocidade
js/risco.js             D'Amico + NCCN
data/mskcc_coef.json    Coeficientes MSKCC vendorizados (com proveniência)
docs/FONTES.md          Citações, coortes e limitações
sw.js                   Service worker (offline)
manifest.webmanifest    Metadados PWA
.nojekyll               Desliga o processamento Jekyll no GitHub Pages
```

Os coeficientes MSKCC são mantidos em dois lugares idênticos: `data/mskcc_coef.json` (fonte canônica documentada) e embutidos em `js/mskcc.js` (para funcionar offline / via `file://` sem `fetch`). Ao atualizar coeficientes, altere **ambos**.

## Deploy no GitHub Pages

Não há passo de build. Basta servir a raiz do repositório.

1. No GitHub: **Settings → Pages**.
2. **Source:** *Deploy from a branch*.
3. **Branch:** `main` (ou a branch desejada), pasta **`/ (root)`**. Salvar.
4. Aguarde ~1 min; o site fica em `https://<usuario>.github.io/gu-onco-calc/`.

O arquivo `.nojekyll` garante que as pastas `js/` e `data/` sejam servidas sem processamento.

## Rodar localmente

Abrir `index.html` direto no navegador funciona (coeficientes embutidos no JS). Para testar o service worker/PWA, sirva por HTTP:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

## Testes

`tests/test_calculos.mjs` valida os cálculos MSKCC contra valores de referência (golden values) reproduzidos a partir dos mesmos coeficientes:

```bash
node tests/test_calculos.mjs
```
