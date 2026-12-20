import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import {
  fetchInstagramFeed,
  resolveInstagramFeedUrl,
} from "@/lib/instagram/behold";
import { NewsListClient } from "@/components/modules/NewsListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ข่าวและประกาศทั้งหมด",
  description: "รวมข่าวสาร โปสเตอร์ประชาสัมพันธ์ และฟีดล่าสุดจาก Instagram สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default async function NewsListPage() {
  const snapshot = await fetchPublicSnapshot();
  const feedUrl = resolveInstagramFeedUrl(snapshot.settings.instagramFeedUrl);
  const igFeed = await fetchInstagramFeed(
    feedUrl,
    snapshot.settings.instagramPostLimit || 8
  );

  return (
    <NewsListClient
      news={snapshot.news}
      instagramPosts={igFeed.posts}
      instagramUsername={igFeed.username}
    />
  );
}
