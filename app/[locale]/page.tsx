/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { TentDivider } from "@/components/Brand";
import { HeroBalloons } from "@/components/HeroBalloons";
import { HeroBanner } from "@/components/HeroBanner";
import { PlannerBar, SetupFeature, VideoClip } from "@/components/Home";
import { PopularRentals } from "@/components/Lists";
import { BUSINESS, smsHref } from "@/lib/business";
import { CATEGORIES } from "@/lib/catalog";
import { FAQ } from "@/lib/content";
import { dict, isLocale, type Locale } from "@/lib/i18n";
import { GALLERY_PHOTOS, GALLERY_VIDEOS } from "@/lib/media";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : "en";
  const t = dict(l);
  const p = (x: string) => `/${l}${x}`;
  const big = CATEGORIES.filter((c) => c.image);
  const small = CATEGORIES.filter((c) => !c.image);

  return (
    <>
      {/* Hero: full-width photo banner */}
      <section className="on-dark relative isolate flex min-h-[560px] items-center overflow-hidden text-ivory sm:min-h-[620px] lg:min-h-[min(86vh,760px)]">
        <HeroBanner alt={t.hero.altBanner} />
        <HeroBalloons count={5} />
        <div className="wrap relative z-[1] py-16 text-center sm:py-20">
          <p className="inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-gold">
            <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
            {t.hero.kicker}
            <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
          </p>
          <h1 className="h-display mx-auto mt-5 max-w-4xl text-[2.6rem] leading-[1.04] drop-shadow-[0_2px_18px_rgba(0,0,0,.55)] sm:text-6xl lg:text-[4.6rem]">
            {t.hero.h1a}
            <br />
            {t.hero.h1b} <span className="text-gold">{t.hero.h1c}</span>
            {t.hero.h1d}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-ivory/90 drop-shadow-[0_1px_10px_rgba(0,0,0,.6)] sm:text-xl">{t.hero.sub}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={p("/plan")} className="btn-gold text-lg shadow-lg shadow-black/30">{t.hero.build}</Link>
            <Link href={p("/rentals")} className="btn-line-light bg-ink/30 text-lg backdrop-blur-sm">{t.hero.browse}</Link>
          </div>
          <p className="mt-7 text-sm text-ivory/80">
            {t.strip.area} · <a className="whitespace-nowrap font-semibold text-gold underline-offset-2 hover:underline" href={BUSINESS.tel}>{BUSINESS.phoneDisplay}</a>
          </p>
        </div>
      </section>
      <PlannerBar />

      {/* Categories */}
      <section className="wrap py-16" aria-labelledby="cats-h">
        <TentDivider className="mb-6" />
        <h2 id="cats-h" className="h-display text-center text-3xl sm:text-4xl">{t.home.shopBy}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-ink/70">{t.home.shopBySub}</p>
        <ul className="mt-10 grid gap-4 md:grid-cols-6">
          {big.map((c, i) => (
            <li key={c.id} className={i === 0 ? "md:col-span-3 md:row-span-2" : "md:col-span-3 lg:col-span-3"}>
              <Link href={c.id === "packages" ? p("/packages") : p(`/rentals?cat=${c.id}`)} className="group relative block h-full min-h-[200px] overflow-hidden rounded-3xl bg-char">
                <img src={c.image} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.03] ${i === 0 ? "" : "object-[50%_40%]"}`} />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <span className="absolute bottom-0 left-0 p-5 text-ivory">
                  <span className={`block font-display font-extrabold ${i === 0 ? "text-3xl" : "text-2xl"}`}>{c.name[l]}</span>
                  <span className="block text-ivory/85">{c.blurb[l]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-3">
          {small.map((c) => (
            <li key={c.id}>
              <Link href={p(`/rentals?cat=${c.id}`)} className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-ink/10 bg-white py-2 pl-2 pr-5 hover:border-ink">
                <img src={c.thumb} alt="" loading="lazy" className="h-12 w-14 rounded-xl bg-white object-contain" />
                <span>
                  <span className="block font-semibold">{c.name[l]}</span>
                  <span className="block text-sm text-ink/65">{c.blurb[l]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <SetupFeature />

      {/* Popular */}
      <section className="wrap py-16" aria-labelledby="pop-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="pop-h" className="h-display text-3xl sm:text-4xl">{t.home.popular}</h2>
          <Link href={p("/rentals")} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">{t.home.seeAll}</Link>
        </div>
        <PopularRentals />
      </section>

      {/* How it works */}
      <section className="bg-ivory py-16" aria-labelledby="how-h">
        <div className="wrap">
          <h2 id="how-h" className="h-display text-3xl sm:text-4xl">{t.home.howTitle}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {t.home.how.map((s, i) => (
              <li key={i} className="relative border-t-2 border-ink pt-5">
                <span className="font-display text-5xl font-extrabold text-bronze">{i + 1}</span>
                <h3 className="mt-2 font-display text-xl font-bold">{s.t}</h3>
                <p className="mt-1 text-ink/75">{s.d}</p>
              </li>
            ))}
          </ol>
          <Link href={p("/plan")} className="btn-dark mt-8">{t.hero.build}</Link>
        </div>
      </section>

      {/* Gallery */}
      <section className="on-dark bg-char py-16 text-ivory" aria-labelledby="gal-h">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="gal-h" className="h-display text-3xl sm:text-4xl">{t.home.galleryTitle}</h2>
            <Link href={p("/gallery")} className="inline-flex min-h-[44px] items-center font-semibold text-gold underline underline-offset-4">{t.home.galleryCta}</Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-[1fr_1fr_0.7fr]">
            {GALLERY_PHOTOS.slice(2, 4).map((g) => (
              <figure key={g.src} className="overflow-hidden rounded-2xl">
                <img src={g.src} alt={g.alt[l]} width={g.w} height={g.h} loading="lazy" className="h-full max-h-[460px] w-full object-cover" />
              </figure>
            ))}
            <VideoClip src={GALLERY_VIDEOS[0].src} poster={GALLERY_VIDEOS[0].poster} title={GALLERY_VIDEOS[0].title[l]} captions={GALLERY_VIDEOS[0].captions} />
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-ivory/15 p-5">
            <div className="flex-1">
              <p className="font-display text-xl font-bold">{t.home.google}</p>
              <p className="text-ivory/75">{t.home.googleSub}</p>
            </div>
            <a href={BUSINESS.google} target="_blank" rel="noopener" className="btn-gold">{t.home.google} ↗</a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="wrap py-16" aria-labelledby="faq-h">
        <h2 id="faq-h" className="h-display text-3xl sm:text-4xl">{t.home.faqTitle}</h2>
        <div className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
          {FAQ.slice(0, 5).map((f) => (
            <details key={f.id} className="group py-1">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q[l]}
                <span aria-hidden className="text-2xl text-bronze group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 text-ink/75">{f.a[l]}</p>
            </details>
          ))}
        </div>
        <Link href={p("/faq")} className="mt-4 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">{t.home.faqAll}</Link>
      </section>

      {/* Closing CTA */}
      <section className="wrap pb-16">
        <div className="grid items-center gap-6 rounded-3xl bg-gold p-8 md:grid-cols-[1fr_auto] md:p-12">
          <div>
            <h2 className="h-display text-3xl sm:text-4xl">{t.home.closeTitle}</h2>
            <p className="mt-2 text-lg">{t.home.closeSub}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={smsHref(t.home.smsDraft)} className="btn-dark text-lg">{t.home.closeText}</a>
            <a href={BUSINESS.tel} className="btn-line text-lg">{t.home.closeCall}</a>
          </div>
        </div>
      </section>
    </>
  );
}
