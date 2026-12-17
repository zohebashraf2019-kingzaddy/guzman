/* eslint-disable @next/next/no-img-element */
import { VideoClip } from "@/components/Home";
import { dict, isLocale } from "@/lib/i18n";
import { GALLERY_PHOTOS, GALLERY_VIDEOS } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/gallery", dict(l).gallery.title, dict(l).gallery.sub);
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  const t = dict(l);
  return (
    <div className="wrap py-10">
      <h1 className="h-display text-4xl sm:text-5xl">{t.gallery.title}</h1>
      <p className="mt-2 text-lg text-ink/75">{t.gallery.sub}</p>
      <h2 className="mt-10 font-display text-2xl font-bold">{t.gallery.photos}</h2>
      <div className="mt-4 columns-1 gap-4 sm:columns-2 lg:columns-3">
        {GALLERY_PHOTOS.map((g) => (
          <figure key={g.src} className="mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-ivory">
            <img src={g.src} alt={g.alt[l]} width={g.w} height={g.h} loading="lazy" decoding="async" className="w-full" />
            <figcaption className="px-3 py-2 text-sm">{g.caption[l]}</figcaption>
          </figure>
        ))}
      </div>
      <section className="on-dark -mx-4 mt-12 rounded-none bg-char px-4 py-10 text-ivory sm:mx-0 sm:rounded-3xl sm:px-8">
        <h2 className="font-display text-2xl font-bold">{t.gallery.videos}</h2>
        <p className="mt-1 text-sm text-ivory/75">{t.gallery.muted} {t.gallery.ccNote}</p>
        <div className="mt-6 flex snap-x gap-4 overflow-x-auto pb-4">
          {GALLERY_VIDEOS.map((v) => (
            <div key={v.id} className="w-[240px] shrink-0 snap-start sm:w-[260px]">
              <VideoClip src={v.src} poster={v.poster} title={v.title[l]} captions={v.captions} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
