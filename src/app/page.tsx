import { fetchPublicSnapshot } from "@/lib/data/repository";
import { HomeClient } from "@/components/modules/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const snapshot = await fetchPublicSnapshot();

  return (
    <HomeClient
      identity={snapshot.identity}
      settings={snapshot.settings}
      timeline={snapshot.timeline}
      schoolLinks={snapshot.schoolLinks}
      projects={snapshot.projects}
      news={snapshot.news}
      upcomingEvents={snapshot.events.slice(0, 3)}
      activePollCount={snapshot.polls.length}
      availableBorrowCount={
        snapshot.borrowItems.filter((item) => item.status === "available").length
      }
    />
  );
}
