import { getPublicSnapshot } from "@/lib/data/store";
import { HomeClient } from "@/components/modules/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const snapshot = getPublicSnapshot();

  return (
    <HomeClient
      identity={snapshot.identity}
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
