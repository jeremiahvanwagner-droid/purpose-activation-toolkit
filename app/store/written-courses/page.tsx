import type { Metadata } from "next";
import Link from "next/link";
import { STORE_URL, SUPPORT_EMAIL, storeBase, storeHref } from "@/lib/store/base";

export const metadata: Metadata = {
  title: "Written course directory | Truth J Blue",
  description: "Explore fourteen completed written courses and contact Truth J Blue about individual access.",
  alternates: { canonical: `${STORE_URL}/written-courses` },
};

const sections = [
  {
    heading: "Legacy and companion editions",
    id: "legacy-and-companion",
    courses: [
      ["Purpose Is Not Found—It’s Remembered", "Trace a recurring pattern in your life, test a purpose statement against it and plan your next 30 days."],
      ["Living as Your Authentic Self", "Rehearse stating a value and a boundary, then compare a recent conversation with an earlier one."],
      ["Thrive in Your Relationships", "Use a private journal to rehearse a request and review a specific commitment in an adult relationship."],
      ["Hearing God Clearly", "Record a starting self-assessment, try four discernment practices and choose a 30-day challenge."],
      ["Purpose Unleashed", "Use the five written Stage 2 sessions to practice cooperation, faith, generosity, kindness and follow-through."],
      ["The Embodied Leader", "Complete a three-day posture audit and track one leadership practice in a 30-day journal."],
      ["Mystical Relationships", "Map a recurring relationship pattern, choose one change and record what happens when you try it."],
    ],
  },
  {
    heading: "Divine Path Walkers written editions",
    id: "divine-path-walkers",
    courses: [
      ["The Architecture of Consciousness (Foundation)", "Map two interpretations of an ambiguous interaction and test one against the available evidence."],
      ["Self-Mastery Without Suppression (Foundation)", "Trace an irritation from cue to thought, then rehearse an honest request, a repair and a follow-up."],
      ["Divine Alignment: From Striving to Resonance (Alignment)", "Predict the effort a commitment will take, test it on a small scale and record your decision."],
      ["Authentic Living: Embodying the Truth You Know (Alignment)", "Practice a boundary tied to a stated value, repair a consequence and document 30 days of follow-through."],
      ["The Inner Light & the Mystic’s Responsibility (Depth & Legacy)", "Draft a stewardship agreement that spells out consent, limits and how to repair a mistake."],
      ["Mystical Lineages & Universal Oneness (Depth & Legacy)", "Curate three sources and compare a Jungian interpretation with another reading of the evidence."],
      ["From Awakening to Service (Depth & Legacy)", "Run a small service project, review feedback and write a handoff that the receiving host can accept or revise."],
    ],
  },
] as const;

export default async function WrittenCoursesPage() {
  const base = await storeBase();
  return (
    <>
      <header className="st-section" style={{ paddingBottom: 0 }}>
        <div className="st-container">
          <Link className="st-book-link" href={storeHref(base, "/courses-workbooks")}>← Courses &amp; Workbooks</Link>
          <h1 className="st-h2">Written course directory</h1>
          <p className="st-blurb">These 14 written courses are complete. Explore the learner project for each course, then contact TJB to arrange individual access. If you already have free or legacy access, continue using your original course or community.</p>
        </div>
      </header>
      {sections.map(({ heading, id, courses }) => (
        <section className="st-section" aria-labelledby={id} key={id}>
          <div className="st-container">
            <h2 className="st-h2" id={id}>{heading}</h2>
            <dl className="st-written-courses">
              {courses.map(([title, project]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{project}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}
      <section className="st-section st-section-alt" aria-labelledby="written-course-inquiry">
        <div className="st-container">
          <h2 className="st-h2" id="written-course-inquiry">Ask about individual course access</h2>
          <p className="st-blurb">Include the course title in your message. TJB can help you arrange individual access or find a course you already have.</p>
          <a className="st-btn st-btn-ghost" href={`mailto:${SUPPORT_EMAIL}?subject=Written%20course%20inquiry`}>Contact TJB about course access</a>
        </div>
      </section>
    </>
  );
}
