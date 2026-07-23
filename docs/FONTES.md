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

## Privacidade e arquitetura

Site 100% estático (HTML/CSS/JS puro), sem backend, sem analytics, sem chamadas de
rede externas em runtime. Nenhum dado de paciente é armazenado — sem cookies,
`localStorage` ou `sessionStorage`. Todo o processamento ocorre em memória no
navegador e é descartado ao recarregar ou fechar a página.
