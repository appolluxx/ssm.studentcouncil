import {
  fetchPublicSnapshot,
  runInstagramCalendarAiSync,
} from "@/lib/data/repository";
import {
  fetchInstagramFeed,
  resolveInstagramFeedUrl,
} from "@/lib/instagram/behold";
import { HomeClient } from "@/components/modules/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Automatically extract any new IG schedule dates onto /calendar (throttled per 10 mins)
  await runInstagramCalendarAiSync().catch(() => {});

  const snapshot = await fetchPublicSnapshot();
  const feedUrl = resolveInstagramFeedUrl(snapshot.settings.instagramFeedUrl);
  const igFeed = await fetchInstagramFeed(
    feedUrl,
    snapshot.settings.instagramPostLimit || 8
  );

  // Show upcoming events (prefer today onwards, fallback to latest events)
  const todayIso = new Date().toISOString().slice(0, 10);
  const futureEvents = snapshot.events.filter((e) => e.dateIso >= todayIso);
  const previewEvents = (
    futureEvents.length > 0 ? futureEvents : snapshot.events.slice(-4)
  ).slice(0, 4);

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
      upcomingEvents={previewEvents}
      activePollCount={snapshot.polls.length}
      availableBorrowCount={
        snapshot.borrowItems.filter((item) => item.status === "available").length
      }
    />
  );
}
