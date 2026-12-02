import type { Metadata } from "next";
import Link from "next/link";
import CheckoutLink from "@/components/CheckoutLink";
import { BEYOND_THE_VEIL_URL } from "@/lib/links";

/**
 * Marketing landing — the public face at "/".
 * The signed-in product surface lives under (app)/ with its own layout.
 */

/**
 * Self-canonical. Search Console (2026-09-14) reported this page as
 * "Duplicate without user-selected canonical" and picked
 * store.truthjblue.com as the canonical, because the storefront declares one
 * and the brand homepage declared none. The storefront keeps its own
 * canonical (app/store/page.tsx); this one anchors the brand entity to www.
 */
export const metadata: Metadata = {
  alternates: { canonical: "https://www.truthjblue.com/" },
};

function Glyph() {
  return (
    <svg className="mk-glyph" viewBox="0 0 40 40" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        <path d="M8 26 L18 9 L26 22 L33 13" strokeOpacity="0.55" />
      </g>
      <g fill="currentColor">
        <circle cx="8" cy="26" r="2.1" />
        <circle cx="18" cy="9" r="2.6" />
        <circle cx="26" cy="22" r="2.1" />
        <circle cx="33" cy="13" r="1.8" />
      </g>
      <circle cx="18" cy="9" r="5.5" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
}

const PILLARS = [
  {
    kicker: "Module 1",
    title: "Purpose Activation Framework",
    body: "Discover the God-given design already knit into you. Rank your core values, map your six life domains, and craft a purpose statement that becomes the compass of the whole toolkit.",
  },
  {
    kicker: "Module 2",
    title: "7-Step Divine Decision Matrix",
    body: "Trade reactive choices for stewardship. Walk any decision through seven clear steps and a scored Values-Based Grid — weighed with prayer, counsel, and peace.",
  },
  {
    kicker: "Module 3",
    title: "Alignment-to-Action Roadmap",
    body: "Close the gap between what you know and what you live. Design your daily ritual and build a practical plan for bringing your intentions into daily practice.",
  },
  {
    kicker: "Module 4",
    title: "Execution Prompts",
    body: "Guided prompts across six themed decks — Purpose, Identity, Decisions, Action, Reflection, Legacy. Your daily companion for aligned living.",
  },
];

const DIFF = [
  {
    title: "",
    body: "Every exercise is fillable. Every answer saves as you write it.",
  },
  {
    title: "Yours to keep.",
    body: "When you finish, export your completed workbook as a beautiful keepsake PDF you'll return to for years.",
  },
  {
    title: "Faith-first, unapologetically.",
    body: "This isn't self-help with a faith veneer. It's stewardship of a Divine assignment, Scripture-grounded from the first page.",
  },
  {
    title: "Keep your work in your account.",
    body: "Sign in with your email to keep your answers in your account and pick up where you left off.",
  },
];

export default function Landing() {
  return (
    <div className="mk">
      {/* Top nav */}
      <nav className="mk-nav">
        <Link className="mk-brand" href="/">
          <Glyph />
          <span>
            <span className="mk-brand-name">TRUTH J BLUE</span>
            <span className="mk-brand-tag">Growth by Choice</span>
          </span>
        </Link>
        <div className="mk-nav-right">
          {/* On a phone the leading words hide (.mk-nav-long) and the links
              become "eBook" / "Audit" / "Toolkit" pills on their own row. */}
          <a href="/created-to-serve" className="mk-nav-link">
            <span className="mk-nav-long">Free </span>eBook
          </a>
          <Link href="https://store.truthjblue.com/product/inner-alignment-audit" className="mk-nav-link">
            <span className="mk-nav-long">Take the </span>Audit
          </Link>
          <a href="/toolkit" className="mk-nav-link">
            <span className="mk-nav-long">Enter the </span>Toolkit
          </a>
        </div>
      </nav>

      {/* Free eBook — added path to the request form. The Audit and Toolkit
          calls below stay the primary product CTAs. */}
      <section className="mk-ebook" aria-label="Free eBook">
        <div className="mk-ebook-inner">
          <div className="mk-ebook-copy">
            <p className="mk-ebook-kicker">Free eBook</p>
            <p className="mk-ebook-title">
              <a href="/created-to-serve">You Were Created to Serve</a>
            </p>
            <p className="mk-ebook-note">
              A Christ-centered guide to identity, gifts, and everyday service. 100 pages · PDF and EPUB ·
              No purchase required.
            </p>
          </div>
          <a className="mk-btn mk-btn-primary" href="/created-to-serve">
            Get the free eBook
            <span className="mk-btn-note">Request your copy</span>
          </a>
        </div>
      </section>

      {/* Hero */}
      <header className="mk-hero">
        <div className="mk-hero-inner">
          <div className="mk-eyebrow">Beyond the Veil · Truth J Blue</div>
          <h1 className="mk-h1">
            You weren't made to wonder about your purpose.
            <span className="mk-h1-accent"> You were made to walk in it.</span>
          </h1>
          <p className="mk-lede">
            An interactive, faith-first digital workbook that turns spiritual clarity into daily, aligned
            action — for believers who love God but feel the gap between knowing and living.
          </p>
          <div className="mk-cta-row">
            <Link className="mk-btn mk-btn-primary" href="https://store.truthjblue.com/product/inner-alignment-audit">
              Explore the paid Audit — $97
              <span className="mk-btn-note">Optional · a focused starting point</span>
            </Link>
            <a className="mk-btn mk-btn-ghost" href="#whats-inside">
              See what's inside
            </a>
          </div>
        </div>
      </header>

      {/* The problem */}
      <section className="mk-section mk-problem">
        <div className="mk-container mk-narrow">
          <div className="mk-eyebrow mk-eyebrow-c">The gap you already feel</div>
          <h2 className="mk-h2">You know what you're called to. You're just not consistently living it.</h2>
          <p className="mk-body">
            You've read the books. Listened to the sermons. Prayed the prayers. And still — somewhere between
            knowing and doing, the bridge collapses. Purpose feels heavy. Clarity comes in flashes, not
            rhythms. You suspect you were made for more than <i>this</i>, and you're right.
          </p>
          <p className="mk-body">
            This isn't a moral failing. It's a design gap. Insight without integration turns into fatigue.
            You don't need more information — you need <b>guided integration</b>, so your perception, emotions,
            identity, and daily structure can finally agree with what Heaven has been saying.
          </p>
        </div>
      </section>

      {/* The promise */}
      <section className="mk-section mk-promise">
        <div className="mk-container">
          <div className="mk-promise-grid">
            <div>
              <div className="mk-eyebrow mk-eyebrow-c">The promise</div>
              <h2 className="mk-h2">From drift to direction. From tension to testimony.</h2>
            </div>
            <div className="mk-promise-body">
              <p className="mk-body">
                The Purpose Activation Toolkit is the guided path from wondering to walking. Not another
                course to consume — a working workbook you complete once and return to.
              </p>
              <p className="mk-body">
                Discover your design. Align your inner life with your Higher Self in Christ. Translate that
                alignment into visible, fruitful action across every domain of your life.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What's inside — the 4 modules */}
      <section id="whats-inside" className="mk-section mk-inside">
        <div className="mk-container">
          <div className="mk-eyebrow mk-eyebrow-c">What's inside</div>
          <h2 className="mk-h2 mk-center">Four interactive modules. One integrated adventure.</h2>
          <div className="mk-pillars">
            {PILLARS.map((p) => (
              <article className="mk-pillar" key={p.title}>
                <div className="mk-pillar-kicker">{p.kicker}</div>
                <h3 className="mk-pillar-title">{p.title}</h3>
                <p className="mk-pillar-body">{p.body}</p>
              </article>
            ))}
          </div>
          <blockquote className="mk-scripture">
            “You are a Child of God, called according to His purpose, equipped with everything you need to
            fulfill your assignment. Now walk in it.”
            <cite>The Purpose Activation Framework</cite>
          </blockquote>
        </div>
      </section>

      {/* Why it's different */}
      <section className="mk-section mk-diff">
        <div className="mk-container mk-narrow">
          <div className="mk-eyebrow mk-eyebrow-c">Why this one</div>
          <h2 className="mk-h2">A workbook that actually works with you.</h2>
          <div className="mk-diff-grid">
            {DIFF.map((d) => (
              <div className="mk-diff-item" key={d.title || d.body}>
                <div className="mk-diff-mark" aria-hidden="true">
                  <Glyph />
                </div>
                <div>
                  {d.title ? <h4 className="mk-diff-title">{d.title}</h4> : null}
                  <p className="mk-diff-body">{d.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The journey */}
      <section className="mk-section mk-journey">
        <div className="mk-container mk-narrow">
          <div className="mk-eyebrow mk-eyebrow-c">The path</div>
          <h2 className="mk-h2">How it unfolds.</h2>
          <ol className="mk-steps">
            <li className="mk-step">
              <span className="mk-step-n">01</span>
              <div>
                <h3 className="mk-step-title">Optional: begin with the Inner Alignment Audit ($97).</h3>
                <p className="mk-step-body">
                  Twenty-eight honest statements across four Alignment Domains — Spiritual Perception,
                  Emotional Regulation, Identity Integration, Life Structure — with clear scoring that shows
                  where you're stable, where there's drift, and the one place to begin.
                </p>
              </div>
            </li>
            <li className="mk-step">
              <span className="mk-step-n">02</span>
              <div>
                <h3 className="mk-step-title">Enter the Toolkit.</h3>
                <p className="mk-step-body">
                  Move through the four modules at your own pace — teaching, exercise, reflection. Your
                  answers save as you write, and signing in keeps them in your account.
                </p>
              </div>
            </li>
            <li className="mk-step">
              <span className="mk-step-n">03</span>
              <div>
                <h3 className="mk-step-title">Sign your commitments.</h3>
                <p className="mk-step-body">
                  Put your name to your purpose plan, your decisions, and your next steps — signed in the
                  app and kept in the keepsake.
                </p>
              </div>
            </li>
            <li className="mk-step">
              <span className="mk-step-n">04</span>
              <div>
                <h3 className="mk-step-title">Export your keepsake.</h3>
                <p className="mk-step-body">
                  When you finish, download your completed workbook as a beautifully typeset PDF — cover
                  page, Alignment Profile, all your answers, every signed commitment. The finished workbook is yours to keep.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* Primary CTA */}
      <section className="mk-section mk-final">
        <div className="mk-container mk-narrow mk-center">
          <div className="mk-eyebrow mk-eyebrow-c">Begin</div>
          <h2 className="mk-h2">
            Take the first step. The rest is a matter of walking.
          </h2>
          <p className="mk-body mk-final-body">
            The full four-module Toolkit is <b>$247 USD</b>, one-time. Want a focused starting point first?
            The Inner Alignment Audit is available separately for $97 USD.
          </p>
          <div className="mk-cta-row mk-center">
            <Link className="mk-btn mk-btn-primary" href="https://store.truthjblue.com/product/inner-alignment-audit">
              Explore the paid Audit →
              <span className="mk-btn-note">Optional starting point</span>
            </Link>
            <CheckoutLink className="mk-btn mk-btn-ghost" href="https://store.truthjblue.com/product/purpose-activation-toolkit">
              Get the Toolkit
              <span className="mk-btn-note">$247 · Lifetime access</span>
            </CheckoutLink>
          </div>
          <p className="mk-assist">
            Already have access?{" "}
            <a href="/toolkit" style={{ color: "inherit", textDecoration: "underline" }}>
              Sign in to continue your work
            </a>
            .
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mk-foot">
        <div className="mk-container mk-foot-inner">
          <Link className="mk-brand" href="/">
            <Glyph />
            <span>
              <span className="mk-brand-name">TRUTH J BLUE</span>
              <span className="mk-brand-tag">Growth by Choice</span>
            </span>
          </Link>
          <div className="mk-foot-links">
            <a href="/created-to-serve">Free eBook</a>
            <Link href="https://store.truthjblue.com/product/inner-alignment-audit">Inner Alignment Audit</Link>
            <a href="/toolkit">Enter the Toolkit</a>
            <a href={BEYOND_THE_VEIL_URL} target="_blank" rel="noreferrer">Beyond the Veil</a>
          </div>
          <p className="mk-foot-fine">
            © Truth J Blue LLC · Divine Path Walkers.
            <br />
            This toolkit is for educational purposes and is not a substitute for medical, psychological, or
            spiritual counsel.
          </p>
        </div>
      </footer>
    </div>
  );
}
