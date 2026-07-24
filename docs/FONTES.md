# Fontes, coortes e limitações

Documento de rastreabilidade científica do gu-onco-calc (V1 — próstata).

> **Limitação transversal:** nenhuma das coortes de origem é brasileira. Todos os
> instrumentos são **apoio à decisão** e não substituem o julgamento clínico
> individualizado.

---

## 1. Nomograma MSKCC pré-prostatectomia radical

Prediz a probabilidade de quatro achados patológicos na peça de prostatectomia radical:
doença órgão-confinada (OCD), extensão extraprostática/extracapsular (ECE),
invasão de vesícula seminal (SVI) e comprometimento linfonodal (LNI).

- **Modelo:** regressão logística com *spline cúbico restrito* (restricted cubic
  spline, 4 nós) sobre o PSA pré-operatório. Preditores: idade, PSA, Grade Group
  da biópsia (Gleason) e estádio clínico (cT). Link logístico: `P = 1/(1+e^-η)`.
- **Metodologia (fonte primária):** Kattan MW, Eastham JA, Scardino PT et al.
  (Memorial Sloan Kettering Cancer Center).
- **Proveniência dos coeficientes:** ferramenta online *MSKCC Prostate Cancer
  Nomograms* (https://www.mskcc.org/nomograms/prostate/pre_op), conjunto de
  coeficientes versionado em **2 de junho de 2022**. Observação de integridade
  científica: os coeficientes numéricos **não estão publicados em um artigo** —
  são reajustados periodicamente na coorte institucional do MSKCC e disponibilizados
  na própria ferramenta.
- **Checagem cruzada da lógica:** reimplementação em Python
  `MedPhysUL/prostate-nomograms` (transformação de spline e link logístico
  conferidos linha a linha).
- **Coorte:** institucional MSKCC (Nova York, EUA); N por desfecho: OCD 14.838,
  ECE 14.851, SVI 14.845, LNI 13.606. População predominantemente branca/segurada.
- **Desempenho (AUC):** OCD 0,766; ECE 0,759; SVI 0,831; LNI 0,836.

### Nós do spline (PSA pré-operatório)
`knot1 = 0,2 · knot2 = 4,78 · knot3 = 7,3 · knot4 = 307,0`

### Mapeamento Gleason → Grade Group (ISUP)
GG1 = Gleason ≤6 (referência) · GG2 = 3+4 · GG3 = 4+3 · GG4 = escore total 8 ·
GG5 = escore total 9–10.

### Estádio clínico
T1c (e demais T1) = referência (coeficiente 0). Categorias com coeficiente:
T2a, T2b, T2c e T3+ (T3a/T3b/T3c agrupados).

> **Nota sobre as Tabelas de Partin (Tosoian et al., BJU Int 2017):** foram
> consideradas como alternativa de fonte primária "limpa" para os mesmos quatro
> desfechos, mas a tabela completa de probabilidades não pôde ser obtida de uma
> cópia verificável no ambiente de desenvolvimento (artigo pago; reproduções
> bloqueadas). Para não transcrever valores não verificados, o modelo de Partin
> **não** foi incluído nesta versão. Pode ser adicionado quando houver acesso à
> tabela publicada.

---

## 2. PSA doubling time (PSADT) e velocidade de PSA

- **PSADT** = `ln(2) / m`, onde `m` é o coeficiente angular da regressão linear de
  `ln(PSA)` sobre o tempo (assume crescimento exponencial / cinética de 1ª ordem).
  Resultado em meses e anos. Se `m ≤ 0` (PSA estável/em queda), o PSADT não é
  aplicável.
- **Velocidade de PSA** = coeficiente angular da regressão linear de PSA (não-log)
  sobre o tempo, em **ng/mL/ano**.
- Método idêntico ao *MSKCC PSA Doubling Time nomogram*.
- **Fontes primárias:**
  - Schmid HP, McNeal JE, Stamey TA. Observations on the doubling time of prostate
    cancer. *Cancer.* 1993;71(6):2031–2040. (cinética log-linear)
  - Carter HB, Pearson JD, Metter EJ et al. Longitudinal evaluation of
    prostate-specific antigen levels in men with and without prostate disease.
    *JAMA.* 1992;267(16):2215–2220. (velocidade de PSA)
- **Limitação:** poucas medidas ou erro analítico do PSA tornam a estimativa
  instável; recomenda-se ≥3 dosagens.

---

## 3. Grupos de risco

### D'Amico (1998)
Classifica em baixo / intermediário / alto risco pelo **escore de Gleason**, PSA e cT.
Regra: prevalece o tier mais alto entre os três fatores.

| Fator | Baixo | Intermediário | Alto |
|-------|-------|---------------|------|
| Estádio | ≤ T2a | T2b | ≥ T2c |
| Gleason | ≤ 6 | 7 | 8–10 |
| PSA (ng/mL) | ≤ 10 | 10–20 | > 20 |

- **Fonte:** D'Amico AV, Whittington R, Malkowicz SB et al. Biochemical outcome
  after radical prostatectomy, external beam radiation therapy, or interstitial
  radiation therapy for clinically localized prostate cancer. *JAMA.*
  1998;280(11):969–974.
- **Coorte:** ≈ 1.872 homens, Boston/EUA, predominantemente branca.

### NCCN v1.2025 (implementação simplificada)
Grupos: muito baixo · baixo · intermediário favorável · intermediário desfavorável ·
alto · muito alto.

- **Fatores de risco intermediário (FRI):** cT2b–T2c; PSA 10–20; Grade Group 2 ou 3.
- **Fatores de alto risco:** cT3a; Grade Group 4–5; PSA > 20.
- **Muito alto:** cT3b–T4; padrão primário de Gleason 5; ou ≥ 2 fatores de alto risco.
- **Intermediário favorável × desfavorável:** desfavorável se GG3, ou ≥ 2 FRI, ou
  ≥ 50% de fragmentos positivos; caso contrário favorável.
- **Muito baixo (subgrupo do baixo):** cT1c, GG1, PSA < 10, densidade de PSA
  < 0,15 ng/mL/g e < 3 fragmentos positivos (≤ 50% em cada). Campos de densidade de
  PSA e % de fragmentos são **opcionais** no app e refinam a subclassificação; quando
  ausentes, o app sinaliza a ressalva.
- **Critério não implementado (simplificação):** "> 4 fragmentos com GG4–5" para
  muito alto (exige dado por fragmento).
- **Fonte:** NCCN Clinical Practice Guidelines in Oncology — Prostate Cancer,
  **v1.2025**. Diretriz de consenso (não coorte única); base majoritariamente
  norte-americana/europeia.

---

---

## 4. Bexiga

### Tabelas de risco EORTC — NMIBC (Ta/T1)
Escore de 6 fatores para probabilidade de **recorrência** e **progressão** em 1 e 5 anos.

**Pontos (recorrência / progressão):**

| Fator | Categoria | Rec | Prog |
|---|---|---|---|
| Nº de tumores | 1 / 2–7 / ≥8 | 0/3/6 | 0/3/3 |
| Tamanho | <3 cm / ≥3 cm | 0/3 | 0/3 |
| Recorrência prévia | primário / ≤1/ano / >1/ano | 0/2/4 | 0/2/2 |
| Categoria T | Ta / T1 | 0/1 | 0/4 |
| CIS concomitante | não / sim | 0/1 | 0/6 |
| Grau (WHO 1973) | G1 / G2 / G3 | 0/1/2 | 0/0/5 |

**Faixas de probabilidade (%):**

- Recorrência: escore 0 → 15% (1a) / 31% (5a); 1–4 → 24/46; 5–9 → 38/62; 10–17 → 61/78.
- Progressão: escore 0 → 0,2/0,8; 2–6 → 1/6; 7–13 → 5/17; 14–23 → 17/45.

- **Fonte:** Sylvester RJ, van der Meijden APM, Oosterlinck W, et al. *Eur Urol.* 2006;49(3):466–477.
- **Coorte:** 2.596 pacientes, 7 ensaios EORTC (Ta/T1), Europa.
- **Limitação de época:** anterior ao BCG de manutenção e à re-RTU rotineira → tende a **superestimar** hoje.
  Existe validação externa **brasileira** do escore.

---

## 5. Rim

### IMDC / Heng — CCR metastático
6 fatores adversos, 1 ponto cada: Karnofsky <80%; diagnóstico→terapia sistêmica <1 ano; Hb < LIN;
cálcio corrigido > 10 mg/dL; neutrófilos > LSN; plaquetas > LSN.
Grupos: **0 = favorável · 1–2 = intermediário · 3–6 = pobre**.
Cálcio corrigido = Ca + 0,8 × (4 − albumina g/dL).
- **Fonte:** Heng DYC, Xie W, Regan MM, et al. *J Clin Oncol.* 2009;27(34):5794–5799.
- **Coorte:** 645 pacientes, 7 centros (Canadá/EUA), era da terapia-alvo. As OS medianas exibidas são
  referência de validação (variam entre estudos).

### MSKCC / Motzer — CCR metastático
5 fatores adversos, 1 ponto cada: Karnofsky <80%; LDH > 1,5× LSN; Hb < LIN; cálcio corrigido > 10 mg/dL;
diagnóstico→tratamento <1 ano. Grupos: **0 = favorável · 1–2 = intermediário · ≥3 = pobre**.
- **Fonte:** Motzer RJ, Mazumdar M, Bacik J, et al. *J Clin Oncol.* 1999;17(8):2530–2540 (atualização 2004).
- **Coorte:** MSKCC (~670 pacientes). **Limitação de época:** era do interferon/citocina.

### Leibovich 2003 — CCR de células claras localizado
Escore 0–11: pT (pT1a 0 / pT1b 2 / pT2 3 / pT3–pT4 4); pN (pNx-pN0 0 / pN1-pN2 2);
tamanho (<10 cm 0 / ≥10 cm 1); grau Fuhrman (1–2 = 0 / 3 = 1 / 4 = 3); necrose (não 0 / sim 1).
Grupos: **baixo 0–2 · intermediário 3–5 · alto ≥6** → sobrevida livre de metástase pós-nefrectomia.
- **Fonte:** Leibovich BC, Blute ML, Cheville JC, et al. *Cancer.* 2003;97(7):1663–1671.
- **Coorte:** 1.671 pacientes, Mayo Clinic, CCR de células claras.

---

## Calculadoras adiadas (fonte não verificável no momento)

Para não transcrever números não confirmados contra a fonte primária, **não** foram incluídas nesta versão:

- **Grupos de risco EAU 2021 (bexiga)** — Sylvester RJ et al. *Eur Urol.* 2021;79(4):480–488. A tabela
  categórica completa (Table 6.2) não pôde ser obtida verificada no ambiente.
- **Escore SSIGN (rim)** — Frank I et al. *J Urol.* 2002;168(6):2395–2400. As atribuições exatas de pontos
  não puderam ser confirmadas (resumos secundários inconsistentes).
- **Nomograma pós-cistectomia (bexiga)** — coeficientes não obtidos de fonte primária verificável
  (mesmo motivo do adiamento das Tabelas de Partin na V1).

Serão adicionadas quando houver acesso ao documento primário.

---

## Privacidade e arquitetura

Site 100% estático (HTML/CSS/JS puro), sem backend, sem analytics, sem chamadas de
rede externas em runtime. Nenhum dado de paciente é armazenado — sem cookies,
`localStorage` ou `sessionStorage`. Todo o processamento ocorre em memória no
navegador e é descartado ao recarregar ou fechar a página.
