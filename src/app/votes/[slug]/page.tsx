import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPublishedPollBySlug } from "@/lib/data/repository";
import { PollCard } from "@/components/modules/VotesClient";
import { ShareLinkButton } from "@/components/modules/ShareLinkButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const poll = await fetchPublishedPollBySlug(slug);
  if (!poll) return { title: "ไม่พบรายการโหวต" };
  return {
    title: poll.title,
    description: poll.description,
  };
}

export default async function SingleVotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const poll = await fetchPublishedPollBySlug(slug);
  if (!poll) notFound();

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/votes"
          className="text-[14px] font-medium text-[#0B2499] hover:underline"
        >
          ดูรายการโหวตทั้งหมด
        </Link>
        <ShareLinkButton label="คัดลอกลิงก์โหวต" />
      </div>
      <PollCard initialPoll={poll} isStandalone />
    </div>
  );
}
