"""Post-process Chromium PDFs: set document metadata, language and display-title preference."""
import sys, glob, os
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject, BooleanObject, DictionaryObject

pdf_dir, slug, title, subtitle, keywords, code = sys.argv[1:7]
for edition in ("Digital", "Print"):
    path = os.path.join(pdf_dir, f"{slug}-{edition}.pdf")
    if not os.path.exists(path):
        continue
    r = PdfReader(path)
    w = PdfWriter(clone_from=r)
    w.add_metadata({
        "/Title": f"{title} — Truth J Blue",
        "/Author": "Truth J Blue LLC",
        "/Subject": f"{code}: {subtitle}",
        "/Keywords": keywords,
        "/Creator": "Truth J Blue Lead Magnet Build System",
    })
    root = w._root_object
    root[NameObject("/Lang")] = TextStringObject("en-US")
    vp = root.get("/ViewerPreferences")
    if vp is None:
        vp = DictionaryObject()
        root[NameObject("/ViewerPreferences")] = vp
    vp[NameObject("/DisplayDocTitle")] = BooleanObject(True)
    with open(path, "wb") as f:
        w.write(f)
