# Urology

[Open the calculator site](https://joshdrobert.github.io/uro/). All calculations use the inputs on this page. No account, remote model or server-side computation is required.

## Reproduce the examples

Open index.html, select a measure and choose Try example. Use Start blank before entering new values.

### [PSA density](https://joshdrobert.github.io/uro/#psa-density)

Normalize serum PSA to the measured prostate volume.

Serum PSA ÷ prostate volume

Serum PSA (ng/mL) = 6.4 · Prostate volume (mL) = 48.0 → 0.133 ng/mL/cc

Use the whole gland volume. Record the imaging method because estimates can differ.

[Standards for MRI reporting-the evolution to PI-RADS v 2.0.](https://pmc.ncbi.nlm.nih.gov/articles/PMC5503981/) · Standards for MRI reporting · Prostate volume and PSA density

### [Prostate volume](https://joshdrobert.github.io/uro/#prostate-volume)

Estimate whole gland volume from three orthogonal MRI diameters.

0.52 × AP × longitudinal × transverse ÷ 1,000

Maximum AP, mid-sagittal (mm) = 40.0 · Maximum longitudinal, mid-sagittal (mm) = 48.0 · Maximum transverse, axial (mm) = 50.0 → 49.92 mL

Use T2-weighted images. The ellipsoid estimate can differ from planimetry in irregular glands.

[PI-RADS v2.1: What has changed and how to report.](https://pmc.ncbi.nlm.nih.gov/articles/PMC8252188/) · PI-RADS v2.1 reporting · Figure 3

### [Bladder outlet obstruction index](https://joshdrobert.github.io/uro/#bladder-outlet-obstruction-index)

Calculate the Abrams–Griffiths number from a male pressure–flow study.

Detrusor pressure at Qmax − 2 × Qmax

Detrusor pressure at peak flow (cm H₂O) = 60.0 · Peak flow (mL/s) = 12.0 → 36.0 BOOI

For men undergoing pressure–flow studies. Use synchronized detrusor pressure and flow from the same void.

[Pressure flow urodynamic studies: the gold standard for diagnosing bladder outlet obstruction.](https://pmc.ncbi.nlm.nih.gov/articles/PMC1477621/) · Pressure flow urodynamic studies · Abrams–Griffiths equation

### [Bladder contractility index](https://joshdrobert.github.io/uro/#bladder-contractility-index)

Quantify contractility from a male pressure–flow study.

Detrusor pressure at Qmax + 5 × Qmax

Detrusor pressure at peak flow (cm H₂O) = 60.0 · Peak flow (mL/s) = 12.0 → 120.0 BCI

For adult male pressure–flow studies. Use the detrusor pressure at peak flow, not maximum detrusor pressure.

[Pressure flow urodynamic studies: the gold standard for diagnosing bladder outlet obstruction.](https://pmc.ncbi.nlm.nih.gov/articles/PMC1477621/) · Pressure flow urodynamic studies · Bladder contractility equation

## Scope of verification

Example arithmetic and browser behavior are software checks. Clinical performance, usability with practicing physicians and effects on patient outcomes have not been established for this implementation.

## Urofold diary and voiding tools

- Voiding efficiency uses 320 mL voided and 80 mL residual to give 80%. [Methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC6322755/)
- In the diary helper enter daytime voids of 300 400 350 330 300, night voids of 200 220 and a morning void of 300 mL. This yields 2400 mL total, 720 mL nocturnal volume, two awakenings and a 400 mL maximum. The nocturnal polyuria index is 30%, the nocturia index is 1.8 and the nocturnal bladder capacity index is 1.2. [Diary equations](https://pmc.ncbi.nlm.nih.gov/articles/PMC9328849/)

Enter volumes only. Diary entries are discarded on reset. Tests use synthetic examples.

## Additional tools

- [Percent free PSA](free-psa/) · 100 × free PSA ÷ total PSA · [Method](https://jamanetwork.com/journals/jama/fullarticle/187545)
- [PSA doubling time](psa-doubling/) · ln(2) ÷ slope of ln(PSA) on elapsed months · [Method](https://pmc.ncbi.nlm.nih.gov/articles/PMC2667701/)
- [Stone volume](stone-volume/) · π × length × width × depth ÷ 6 · [Method](https://pmc.ncbi.nlm.nih.gov/articles/PMC8113220/)
- [Urate fractional excretion](urate/) · 100 × urine urate × serum creatinine ÷ (serum urate × urine creatinine) · [Method](https://pmc.ncbi.nlm.nih.gov/articles/PMC4841844/)
- [Testis volume](lambert/) · 0.71 × length × width × height ÷ 1000 · [Method](https://pmc.ncbi.nlm.nih.gov/articles/PMC5332232/)
- [Volume asymmetry](asymmetry/) · 100 × |right − left| ÷ larger volume · [Method](https://pmc.ncbi.nlm.nih.gov/articles/PMC6568151/)
- [Total motile sperm count](motile-count/) · Volume × concentration × total motility ÷ 100 · [Method](https://pmc.ncbi.nlm.nih.gov/articles/PMC9302705/)
- [R.E.N.A.L. nephrometry](renal-score/) · Size + exophytic score + nearness score + polar location · [Method](https://pubmed.ncbi.nlm.nih.gov/19616235/)
