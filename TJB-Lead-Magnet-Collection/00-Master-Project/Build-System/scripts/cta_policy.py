"""Founder decision A-19 (2026-12-07): the FREE eBook (You Were Created to Serve) is the main call to action
in every lead magnet. The paid Inner Alignment Audit and other store offers are optional, secondary steps.
Applied on top of lm_data1/2 so the decision is auditable in one place."""
from lm_data1 import EBK, AUD

AUDIT_LINE = ("Optional: if you would like a structured, paid self-assessment of four domains of your inner life, "
              "the Inner Alignment Audit is available in the Truth J Blue store: " + AUD)

# per-LM bridge sentence for the eBook email (replaces the old Audit email)
BRIDGE = {
 "LM-01": "The checklist helps you notice where your gifts, care and values overlap. If you want the story and framework behind it, the free eBook, You Were Created to Serve, explores identity, grace gifts and everyday service.",
 "LM-02": "A reflection practice works best when you know who you are underneath the stories you tell. The free eBook, You Were Created to Serve, starts with identity before activity.",
 "LM-03": "If your seven answers pointed toward purpose, the free eBook, You Were Created to Serve, is a good next read. It explores identity, recognizing your gifts and serving through love.",
 "LM-04": "Direction needs a next step you can actually take. The free eBook, You Were Created to Serve, is a gentle place to begin: identity first, then gifts, then everyday service.",
 "LM-05": "Know someone who would value the book and this companion? The eBook is free, in PDF and EPUB, and you are welcome to send them the link. If you have not yet read it, this is the place to start.",
 "LM-06": "If these indicators left you wondering what you were made for, the free eBook, You Were Created to Serve, is a gentle place to begin. It starts with identity, not performance.",
 "LM-07": "After a week of examining your thoughts, you may want a longer, faith-centered reflection on who you are. The free eBook, You Were Created to Serve, begins with identity before activity.",
 "LM-08": "Clear speech starts with a clear sense of what you have been given to say. The free eBook, You Were Created to Serve, helps you recognize your gifts and put them to work in love.",
 "LM-09": "Deciding for yourself starts with knowing who you are. The free eBook, You Were Created to Serve, explores identity before activity and how to serve through love.",
 "LM-10": "Good judgment about any tool starts with your foundations. The free eBook, You Were Created to Serve, helps you reflect on identity, gifts and service before deciding what to hand to a machine.",
 "LM-11": "A choice is easier to keep when it rests on who you are. The free eBook, You Were Created to Serve, explores identity, gifts and everyday service.",
 "LM-12": "If you are not sure you are ready for mentorship, a gentle place to begin is the free eBook, You Were Created to Serve. It is free, with no obligation.",
}
FACT = "It is a free, Christ-centered eBook by Jeremiah Van Wagner, available as a PDF and EPUB."

def apply(LMS):
    for c, d in LMS.items():
        if d.get("_cta_applied"):  # idempotent: several scripts import this
            continue
        d["_cta_applied"] = True
        # 1. next steps: free eBook first, then the rest in their previous order
        rest = [(n, u) for n, u in d["next"] if u != EBK and not n.startswith("Free eBook")]
        d["next"] = [("Free eBook: You Were Created to Serve", EBK)] + rest
        # 2. replace the email that carried the Audit CTA with the eBook email
        em = [list(e) for e in d["emails"]]
        idx = next((i for i, e in enumerate(em) if "Inner Alignment Audit" in e[3] or e[4].rstrip("/") == AUD), None)
        if idx is not None:
            em[idx] = ["A free next read: You Were Created to Serve", "Free, in PDF and EPUB.",
                       BRIDGE[c] + "\n\n" + FACT, "Get the free eBook", EBK]
        # 2b. an older secondary email that also carried the eBook CTA would now repeat it: point it back to the asset
        import re
        for i, e in enumerate(em):
            if i != idx and e[4].rstrip("/") == EBK:
                body = re.sub(r"\s*(If|Should)[^.]*\bfree eBook[^.]*\.", "", e[2]).rstrip()
                body = re.sub(r"\n\nIf you would like a deeper look[^.]*free eBook[^.]*\.", "", body).rstrip()
                em[i] = [e[0], e[1], body, "Open your copy", "[DOWNLOAD LINK]"]
        # 3. keep the Audit as an optional line in the last email (once)
        last = em[-1]
        if "Inner Alignment Audit" not in last[2]:
            last[2] = last[2].rstrip() + "\n\n" + AUDIT_LINE
        d["emails"] = [tuple(e) for e in em]
    return LMS
