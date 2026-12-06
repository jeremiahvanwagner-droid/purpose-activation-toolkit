import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/store/ProductCard";
import ViewContent from "@/components/store/ViewContent";
import { STORE_URL, storeBase, storeHref } from "@/lib/store/base";
import { findCollection, getStore } from "@/lib/store/catalog";
import { PRINT_COLLECTION_TITLE } from "@/lib/store/lulu-books";
import { COLLECTIONS, SERIES_TITLE } from "@/lib/store/overlay";
import { librarySchema } from "@/lib/store/schema";

// Next 15 hands route params and the query string to the page as promises.
type Params = { params: Promise<{ collection: string }>; searchParams?: Promise<{ b?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = findCollection((await params).collection);
  if (!c) return {};
  return {
    title: c.title,
    description: c.seo,
    alternates: { canonical: `${STORE_URL}/${c.key}` },
  };
}

export default async function CollectionPage({ params, searchParams }: Params) {
  const collection = findCollection((await params).collection);
  if (!collection) notFound();

  const query = (await searchParams) ?? {};
  const base = await storeBase();
  const store = await getStore();
  const items = store.inCollection(collection.key);
  const ratio = collection.key === "work-with-jeremiah" ? "tall" : collection.key === "programs-mentorship" || collection.key === "start-here" ? "wide" : "std";
  const gridClass = ratio === "wide" ? "st-grid st-grid-2" : ratio === "tall" ? "st-grid st-grid-4" : "st-grid";
  const others = COLLECTIONS.filter((c) => c.key !== collection.key);

  // The product feed sends each of the twelve books to /library?b=N, because
  // the Library has no page per book. A visitor arriving from a book's ad is
  // reported as having viewed that book, with the id the catalog knows.
  const viewedBook =
    collection.key === "library" && query.b ? store.books.find((b) => String(b.n) === query.b) ?? null : null;

  return (
    <>
      {collection.key === "library" ? <JsonLd data={librarySchema(store.books)} /> : null}
      {viewedBook ? (
        <ViewContent id={viewedBook.id} name={`${SERIES_TITLE} — Book ${viewedBook.n}: ${viewedBook.title}`} category={collection.title} />
      ) : null}
      <section className="st-section" style={{ paddingBottom: 0 }}>
        <div className="st-container">
          <nav className="st-crumbs" aria-label="Breadcrumb">
            <Link href={storeHref(base, "/")}>The Store</Link>
            <span aria-hidden="true">›</span>
            <b>{collection.title}</b>
          </nav>
          <div className="st-head" style={{ marginBottom: 0 }}>
            <div>
              <div className="st-kicker">Truth J Blue · The Store</div>
              <h1 className="st-h2" style={{ fontSize: "clamp(2rem, 1.4rem + 2.4vw, 3.2rem)" }}>
                {collection.title}
              </h1>
              <p className="st-blurb">{collection.blurb}</p>
              {collection.key === "library" ? (
                <p className="st-buy-note" style={{ marginTop: 12 }}>
                  Looking for a printed book? <Link href={storeHref(base, "/books")}>Browse books in print</Link>.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="st-section">
        <div className="st-container">
          {collection.key === "library" ? (
            <div className="st-book-list">
              {store.books.map((b) => (
                <a key={b.id} className="st-book-row" href={b.href} target="_blank" rel="noreferrer">
                  <span className="st-book-cover">
                    {b.image ? (
                      <Image src={b.image} alt={`${SERIES_TITLE} — Book ${b.n}: ${b.title}`} fill sizes="110px" style={{ objectFit: "cover" }} />
                    ) : null}
                  </span>
                  <span>
                    <span className="st-book-n">Book {b.n}</span>
                    <span className="st-book-title" style={{ display: "block", fontSize: "1.15rem", marginTop: 4 }}>
                      {b.title}
                    </span>
                    <p dangerouslySetInnerHTML={{ __html: b.descriptionHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().replace(/\s*Book \d+ of the twelve-book.*$/i, "") }} />
                    <span className="st-book-link">Read on Amazon ↗</span>
                  </span>
                </a>
              ))}
            </div>
          ) : items.length ? (
            <div className={gridClass}>
              {items.map((item) => (
                <ProductCard key={item.id} item={item} base={base} ratio={ratio} sizes={ratio === "wide" ? "(max-width: 720px) 100vw, 50vw" : "(max-width: 720px) 100vw, 33vw"} />
              ))}
            </div>
          ) : (
            <p className="st-blurb">Nothing here just now — check back soon.</p>
          )}
          {collection.key === "courses-workbooks" ? (
            <aside id="growth-by-choice" aria-labelledby="growth-by-choice-title" style={{ marginTop: 48 }}>
              <p className="st-kicker">Adult-facilitated afterschool pilot</p>
              <h2 id="growth-by-choice-title" className="st-h2">Growth by Choice — The Library Decision</h2>
              <p className="st-blurb">
                In four sessions of 30 to 35 minutes, learners build an evidence card, compare two groups,
                check a memorable story and deliver a one-minute briefing to a librarian.
              </p>
              <p className="st-buy-note">
                A family or afterschool facilitator can contact TJB to discuss the participating site and adult supervision.
              </p>
              <div className="st-cta-row">
                <a className="st-btn st-btn-ghost" href="mailto:support@truthjblue.com?subject=Growth%20by%20Choice%20facilitator%20inquiry">
                  Ask about hosting a supervised pilot
                </a>
              </div>
            </aside>
          ) : null}
          {collection.key === "courses-workbooks" ? (
            <aside id="beyond-the-veil" aria-labelledby="beyond-the-veil-title" style={{ marginTop: 48 }}>
              <h2 id="beyond-the-veil-title" className="st-h2">Beyond the Veil mentorship</h2>
              <p className="st-blurb">
                The written curriculum begins with an orientation and continues for twelve weeks. It includes
                reflection on identity, discernment and service, with private practices you can apply to a decision.
              </p>
              <p className="st-buy-note">
                Adults can contact TJB to ask about one-to-one mentorship or the availability of recordings.
              </p>
              <div className="st-cta-row">
                <a className="st-btn st-btn-ghost" href="mailto:support@truthjblue.com?subject=Beyond%20the%20Veil%20inquiry">
                  Ask about Beyond the Veil
                </a>
              </div>
            </aside>
          ) : null}
        </div>
      </section>

      <section className="st-section st-section-alt">
        <div className="st-container">
          <div className="st-kicker">Keep exploring</div>
          <div className="st-cta-row">
            {collection.key === "courses-workbooks" ? (
              <Link className="st-btn st-btn-ghost" href={storeHref(base, "/written-courses")}>Written courses in development</Link>
            ) : null}
            {others.map((c) => (
              <Link key={c.key} className="st-btn st-btn-ghost" href={storeHref(base, `/${c.key}`)}>
                {c.title}
              </Link>
            ))}
            <Link className="st-btn st-btn-ghost" href={storeHref(base, "/books")}>
              {PRINT_COLLECTION_TITLE}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
