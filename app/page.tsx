import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import StoryCard from "@/components/StoryCard";
import NewsletterSignup from "@/components/NewsletterSignup";
import { getHomepageData } from "@/sanity/lib/homepage";

const sectionNames = ["world", "technology", "business"];

export default async function Home() {
  const cms = await getHomepageData();
  const mergedStories = cms.stories;

  const lead =
    mergedStories.find((story) => story.slug === cms.leadSlug) ||
    cms.stories[0];

  const configuredSecondary = cms.secondarySlugs
    .map((slug) => mergedStories.find((story) => story.slug === slug && story.slug !== lead?.slug))
    .filter((story): story is NonNullable<typeof story> => Boolean(story));

  const secondary = [
    ...configuredSecondary,
    ...mergedStories.filter((story) => story.slug !== lead?.slug),
  ]
    .filter(
      (story, index, all) =>
        all.findIndex((item) => item.slug === story.slug) === index,
    )
    .slice(0, 2);

  const latest = mergedStories
    .filter(
      (story) =>
        story.slug !== lead?.slug &&
        !secondary.some((item) => item.slug === story.slug),
    )
    .slice(0, 4);

  const explore = mergedStories
    .filter(
      (story) =>
        story.slug !== lead?.slug &&
        !secondary.some((item) => item.slug === story.slug) &&
        !latest.some((item) => item.slug === story.slug),
    )
    .slice(0, 3);

  const storiesByCategory = (category: string) =>
    mergedStories.filter(
      (story) => story.category === category.toLowerCase(),
    );

  return (
    <>
      <SiteHeader />

      <main className="wrap home-main">
        <div className="home-edition-bar">
          <span>INTERNATIONAL EDITION</span>
          <p>
            Independent reporting, analysis and explainers across the stories
            shaping the world.
          </p>
          <Link href="/latest">Latest coverage →</Link>
        </div>

        <section className="home-top-stories">
          <div className="home-section-label">
            <span className="eyebrow">TOP STORIES</span>
            <span>What matters now</span>
          </div>

          {lead ? <div className="hero">
            <article className="hero-main">
              <div className="hero-art">
                {lead.image && <Image
                  src={lead.image}
                  alt={lead.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 70vw"
                  className="hero-image"
                />}
              </div>

              <div className="hero-copy">
                <Link
                  className="eyebrow"
                  href={"/category/" + lead.category}
                >
                  MAIN STORY
                </Link>

                <h1>
                  <Link href={"/news/" + lead.slug}>{lead.title}</Link>
                </h1>

                <p>{lead.excerpt}</p>

                <div className="byline">
                  By {lead.author} · {lead.readTime}
                </div>
              </div>
            </article>

            <div className="hero-side">
              {secondary.map((story) => (
                <StoryCard key={story.slug} story={story} />
              ))}
            </div>
          </div> : <div className="news-empty-state">
            <span className="eyebrow">MAIN STORY NEWS</span>
            <h1>Coverage is on its way.</h1>
            <p>Published reporting will appear here as soon as it is available.</p>
            <Link href="/about">About our newsroom <span aria-hidden="true">→</span></Link>
          </div>}
        </section>

        <nav className="home-discover" aria-label="Explore news topics">
          <div className="home-discover-intro">
            <span className="eyebrow">EXPLORE COVERAGE</span>
            <strong>Follow the stories shaping your world.</strong>
          </div>
          <div className="home-discover-links">
            <Link href="/category/world">World <span aria-hidden="true">↗</span></Link>
            <Link href="/category/technology">Technology <span aria-hidden="true">↗</span></Link>
            <Link href="/category/business">Business <span aria-hidden="true">↗</span></Link>
            <Link href="/latest">All stories <span aria-hidden="true">↗</span></Link>
          </div>
        </nav>

        {latest.length > 0 && <section id="latest" className="section home-latest-section">
          <div className="section-head">
            <h2>Latest News</h2>
            <Link href="/latest">View all</Link>
          </div>

          <div className="latest-grid">
            {latest.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </div>
        </section>}

        <section className="home-newsletter" id="newsletter" aria-labelledby="home-newsletter-title">
          <div className="home-newsletter-copy">
            <span className="eyebrow">THE MAIN STORY NEWSLETTER</span>
            <h2 id="home-newsletter-title">Stay ahead of the story.</h2>
            <p>A concise briefing of the stories that matter, with context beyond the headlines.</p>
          </div>
          <div className="home-newsletter-action">
            <NewsletterSignup />
          </div>
        </section>

        {mergedStories.length > 0 && <section className="content-grid home-sections-layout">
          <div>
            {sectionNames.map((sectionName) => {
              const items = storiesByCategory(sectionName);
              const featured = items[0];
              if (!featured) return null;

              return (
                <section
                  id={sectionName}
                  className="section category"
                  key={sectionName}
                >
                  <div className="section-head">
                    <h2>
                      {sectionName[0].toUpperCase() + sectionName.slice(1)}
                    </h2>
                    <Link href={"/category/" + sectionName}>
                      More {sectionName[0].toUpperCase() + sectionName.slice(1)}
                    </Link>
                  </div>

                  <div className="category-grid">
                    <StoryCard story={featured} />

                    <div className="headline-list">
                      {items.slice(1, 4).map((story) => (
                        <article key={story.slug}>
                          <Link
                            className="eyebrow"
                            href={"/category/" + story.category}
                          >
                            {story.category.toUpperCase()}
                          </Link>
                          <h3>
                            <Link href={"/news/" + story.slug}>
                              {story.title}
                            </Link>
                          </h3>
                          <p>{story.excerpt}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          <aside className="home-rail">
            <div className="sidebox">
              <div className="section-head">
                <h2>In focus</h2>
              </div>

              {mergedStories.slice(0, 5).map((story, index) => (
                <article className="ranked" key={story.slug}>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  <div>
                    <span className="eyebrow">LATEST COVERAGE</span>
                    <h3>
                      <Link href={"/news/" + story.slug}>{story.title}</Link>
                    </h3>
                  </div>
                </article>
              ))}
            </div>

          </aside>
        </section>}

        {explore.length > 0 && <section className="section video" id="explore">
          <div className="section-head">
            <h2>More to explore</h2>
            <Link href="/latest">All stories</Link>
          </div>

          <div className="video-grid">
            {explore.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </div>
        </section>}
      </main>

      <SiteFooter />
    </>
  );
}
