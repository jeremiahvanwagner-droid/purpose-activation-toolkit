"""Citation verification results (web search, 2026-12-07). Status text is looked up by regex on the source string."""
import re

V = "Checked 2026-12-07 by web search against PubMed/DOI/publisher or library records: authors, title, journal, volume/issue and pages match. Abstract-level only; full text not read."
BK = "Checked 2026-12-07 against library/publisher catalog records: authors, title, publisher and year found."
RULES = [
 (r"Sheldon & Elliot", V), (r"Gollwitzer", V), (r"Ryan & Deci", V), (r"Damon", V), (r"Kross", V), (r"Pennebaker", V),
 (r"Higgins", V), (r"Locke & Latham", V), (r"Bandura", V), (r"Lally", V), (r"Kernis", V), (r"Sisk", V), (r"Yeager", V),
 (r"Mehrabian", V + " Note: the '7-38-55' reading is widely over-generalized; the guide says so."),
 (r"Kruger", V), (r"Iyengar", V), (r"Allen et al", V), (r"Eby et al", V),
 (r"Neff", "Checked 2026-12-07: paper, author, year and journal (Self and Identity, vol. 2) confirmed; the page range 85–101 was NOT independently confirmed. Verify before print release."),
 (r"Reynolds & Gutman", "Checked 2026-12-07: article, authors and Feb/Mar 1988 Journal of Advertising Research confirmed; volume/issue and pages 11–31 were NOT independently confirmed. Verify before print release."),
 (r"Dell.Acqua", "Checked 2026-12-07: HBS Working Paper 24-013 confirmed (later published in Organization Science; revision dates differ). Statements in the guide are limited to the paper's general finding."),
 (r"Long & Magerko", "Checked 2026-12-07: CHI '20 paper, authors and title confirmed (pp. 1–16)."),
 (r"NIST AI RMF 1\.0|NIST AI 100-1", "Checked 2026-12-07: framework confirmed as a voluntary NIST publication (January 2023); the exact day was not seen. NIST says it is revising the AI RMF, so confirm the current version at nist.gov."),
 (r"NIST AI 600-1", "Checked 2026-12-07: NIST states it released AI 600-1 on July 26, 2024."),
 (r"EU AI Act", "Checked 2026-12-07: secondary sources report that the Digital Omnibus on AI (reportedly in force July 2026) revised Article 4 but kept an AI-literacy obligation; sources disagree on the exact wording. Guide text stays hedged. Check the Official Journal and obtain legal review before release."),
 (r"Festinger", BK + " Published 1957 by Row, Peterson; Stanford University Press reissued it in 1962 (manuscript cites Row, Peterson / Stanford reissue)."),
 (r"Beck \(1976\)", BK), (r"Heath & Heath", BK), (r"Rogers & Farson", BK + " Industrial Relations Center, University of Chicago."),
 (r"Stone, Patton", BK + " 2010 Penguin 10th-anniversary (2nd) edition."), (r"French & Raven", "Checked 2026-12-07: chapter and pages 150–167 confirmed in Cartwright (Ed.), Studies in Social Power (Institute for Social Research, University of Michigan, 1959)."),
 (r"Kahneman", BK), (r"Thaler & Sunstein", BK), (r"Miller & Rollnick", BK + " Catalogs give 2012 or 2013; a fourth edition now exists."),
]

def status(source, original=""):
    for pat, st in RULES:
        if re.search(pat, source):
            return st
    return original
