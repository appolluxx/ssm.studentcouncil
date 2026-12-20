import { fetchPublicSnapshot } from "@/lib/data/repository";
import {
  fetchInstagramFeed,
  resolveInstagramFeedUrl,
} from "@/lib/instagram/behold";
import { HomeClient } from "@/components/modules/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const snapshot = await fetchPublicSnapshot();
  const feedUrl = resolveInstagramFeedUrl(snapshot.settings.instagramFeedUrl);
  const igFeed = await fetchInstagramFeed(
    feedUrl,
    snapshot.settings.instagramPostLimit || 8
  );

  return (
    <HomeClient
      identity={snapshot.identity}
      settings={snapshot.settings}
      timeline={snapshot.timeline}
      schoolLinks={snapshot.schoolLinks}
      projects={snapshot.projects}
      news={snapshot.news}
      instagramPosts={igFeed.posts}
      instagramUsername={igFeed.username}
      upcomingEvents={snapshot.events.slice(0, 3)}
      activePollCount={snapshot.polls.length}
      availableBorrowCount={
        snapshot.borrowItems.filter((item) => item.status === "available").length
      }
    />
  );
}
