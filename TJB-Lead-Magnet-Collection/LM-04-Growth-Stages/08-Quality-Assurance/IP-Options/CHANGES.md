# LM-04 option changes (exact text)

> **DRAFT v1.0 — pending Truth J Blue approval. Internal decision document. Not for publication.**

Lines removed (-) and added (+) in the manuscript, compared with the live draft. Everything not shown is identical.

## Option B: keep the program name and stages; drop the Hill reference and the acronym

```diff
-Growth S.P.U.R.T. was a Truth J Blue program built around three stages of personal development: **Discovery**, **Development** and **Formulation**. SPURT stands for *Success Principle Understanding Reformative Training*. The original program drew on success principles popularised in Napoleon Hill's *Think and Grow Rich*, practical life experience and Scripture. The statements in this assessment are Truth J Blue's own wording, written for self-reflection.
+Growth S.P.U.R.T. is a Truth J Blue name for three stages of personal development: **Discovery**, **Development** and **Formulation**. The statements in this assessment are Truth J Blue's own wording, written for self-reflection.
-Truth J Blue designed the 24 statements and the three-stage structure for reflection. They have not been psychometrically validated. Growth S.P.U.R.T. is a Truth J Blue program name; Napoleon Hill's *Think and Grow Rich* is mentioned for attribution only.
+Truth J Blue designed the 24 statements and the three-stage structure for reflection. They have not been psychometrically validated. Growth S.P.U.R.T. is a Truth J Blue name.
```

## Option C: neutral name; no program name, no Hill

```diff
-slug: LM-04-Personal-Growth-SPURT-Assessment
-title: Personal Growth SPURT Assessment
+slug: LM-04-Personal-Growth-Stage-Assessment
+title: Personal Growth Stage Assessment
-keywords: personal growth assessment, self-assessment, goals, habits, discovery, development, Growth SPURT, Truth J Blue
+keywords: personal growth assessment, self-assessment, goals, habits, discovery, development, growth stages, Truth J Blue
-## Where the name comes from
+## The three stages
-Growth S.P.U.R.T. was a Truth J Blue program built around three stages of personal development: **Discovery**, **Development** and **Formulation**. SPURT stands for *Success Principle Understanding Reformative Training*. The original program drew on success principles popularised in Napoleon Hill's *Think and Grow Rich*, practical life experience and Scripture. The statements in this assessment are Truth J Blue's own wording, written for self-reflection.
-
-## The three stages
+These three stages are Truth J Blue's own way of describing stretches of growth many people move through. They are a tool for reflection, not a validated model.
-Truth J Blue designed the 24 statements and the three-stage structure for reflection. They have not been psychometrically validated. Growth S.P.U.R.T. is a Truth J Blue program name; Napoleon Hill's *Think and Grow Rich* is mentioned for attribution only.
+Truth J Blue designed the 24 statements and the three-stage structure for reflection. They have not been psychometrically validated.
```

## What else changes under Option C (generated files and names)
- Title everywhere: *Personal Growth SPURT Assessment* becomes *Personal Growth Stage Assessment* (cover, copyright page, PDFs, DOCX, promo card).
- File and folder names: `LM-04-Personal-Growth-SPURT-Assessment-*` becomes `LM-04-Personal-Growth-Stage-Assessment-*`; the folder `LM-04-Growth-SPURT` becomes `LM-04-Growth-Stages`.
- Source data (`lm_data1.py`): title, tracking tag (`lm04_growth_spurt` becomes `lm04_growth_stages`), social copy that says "Free SPURT Assessment", the research note about the program name, and the research gap list (the program-IP items drop out).
- Marketing, emails, social, implementation spec, registers and the Lead Magnet Map are regenerated from that data. The recommended headline ("Which Stage of Growth Are You In? Find Out in Ten Minutes") needs no change.

## What does not change under any option
No text from the legacy lesson documents, no Hill-derived principle definitions, no KJV breakdown text, and none of the 2018-19 income, graduation-bonus or distribution content. The 24 statements are original wording. Scripture quotations are WEB.
