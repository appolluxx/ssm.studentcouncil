import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarBlank,
  Clock,
  MapPin,
  Users,
} from "@phosphor-icons/react/dist/ssr";
import { fetchPublicSnapshot, fetchPublishedNewsBySlug } from "@/lib/data/repository";
import { ShareLinkButton } from "@/components/modules/ShareLinkButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await fetchPublishedNewsBySlug(slug);
  if (!item) {
    return { title: "ไม่พบข่าวประกาศ" };
  }
  return {
    title: item.title,
    description: item.summary,
    openGraph: {
      title: item.title,
      description: item.summary,
      images: [item.coverImage],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [item, snapshot] = await Promise.all([
    fetchPublishedNewsBySlug(slug),
    fetchPublicSnapshot(),
  ]);

  if (!item) {
    notFound();
  }

  const related = snapshot.news.filter((n) => n.slug !== item.slug).slice(0, 3);

  return (
    <div className="max-w-[960px] mx-auto px-4 md:px-6 py-8 space-y-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/news"
          className="inline-flex items-center text-[14px] font-medium text-[#0B2499] hover:underline"
        >
          กลับไปหน้ารวมข่าวและประกาศ
        </Link>
        <ShareLinkButton />
      </div>

      <article className="bg-white rounded-3xl border border-[#0A0D16]/8 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Poster Image Column */}
          <div className="md:col-span-5 bg-[#EBEEF5]">
            <img
              src={item.coverImage}
              alt={item.title}
              className="w-full h-full max-h-[540px] object-cover"
            />
          </div>

          {/* Content Column */}
          <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-[13px] font-semibold text-[#0B2499]">
                  {item.category}
                </p>
                <h1 className="text-[24px] md:text-[28px] font-semibold text-[#0A0D16] leading-snug">
                  {item.title}
                </h1>
                <p className="text-[15px] text-[#4B5565] leading-relaxed">
                  {item.summary}
                </p>
              </div>

              {/* 4-Icon Spec Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-[#0A0D16]/8">
                <div className="space-y-1">
                  <CalendarBlank size={18} weight="regular" className="text-[#0B2499]" aria-hidden="true" />
                  <p className="text-[12px] text-[#667085]">วันที่</p>
                  <p className="text-[13px] font-semibold text-[#0A0D16] tabular-nums">
                    {item.specDate}
                  </p>
                </div>
                <div className="space-y-1">
                  <Clock size={18} weight="regular" className="text-[#0B2499]" aria-hidden="true" />
                  <p className="text-[12px] text-[#667085]">เวลา</p>
                  <p className="text-[13px] font-semibold text-[#0A0D16] tabular-nums">
                    {item.specTime}
                  </p>
                </div>
                <div className="space-y-1">
                  <MapPin size={18} weight="regular" className="text-[#0B2499]" aria-hidden="true" />
                  <p className="text-[12px] text-[#667085]">สถานที่</p>
                  <p className="text-[13px] font-semibold text-[#0A0D16]">
                    {item.specLocation}
                  </p>
                </div>
                <div className="space-y-1">
                  <Users size={18} weight="regular" className="text-[#0B2499]" aria-hidden="true" />
                  <p className="text-[12px] text-[#667085]">กลุ่มเป้าหมาย</p>
                  <p className="text-[13px] font-semibold text-[#0A0D16]">
                    {item.specAudience}
                  </p>
                </div>
              </div>

              <div className="text-[15px] text-[#273046] leading-[1.8] whitespace-pre-line">
                {item.contentMd}
              </div>
            </div>

            <div className="pt-4 border-t border-[#0A0D16]/8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13px] text-[#667085]">
                เผยแพร่โดย {item.createdByName}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {item.category === "โหวต" ? (
                  <Link
                    href="/votes"
                    className="inline-flex items-center justify-center h-11 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
                  >
                    ไปหน้าโหวตออนไลน์
                  </Link>
                ) : (
                  <Link
                    href="/calendar"
                    className="inline-flex items-center justify-center h-11 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
                  >
                    ดูในปฏิทินกิจกรรม
                  </Link>
                )}
                <Link
                  href="/feedback"
                  className="inline-flex items-center justify-center h-11 px-5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0A0D16] text-[14px] font-medium transition-colors"
                >
                  สอบถามสภานักเรียน
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-[18px] font-semibold text-[#0A0D16]">
            ประกาศอื่นจากสภานักเรียน
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/news/${r.slug}`}
                className="bg-white rounded-2xl border border-[#0A0D16]/8 hover:border-[#0B2499]/35 p-4 flex items-center gap-3.5 transition-colors"
              >
                <img
                  src={r.coverImage}
                  alt={r.title}
                  className="w-16 h-20 rounded-xl object-cover shrink-0 bg-[#EBEEF5]"
                />
                <div className="min-w-0 space-y-1">
                  <p className="text-[12px] font-semibold text-[#0B2499]">
                    {r.category}
                  </p>
                  <p className="text-[14px] font-semibold text-[#0A0D16] line-clamp-2 leading-snug">
                    {r.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
