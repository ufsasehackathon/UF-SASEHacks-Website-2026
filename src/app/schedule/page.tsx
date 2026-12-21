import type { Metadata } from "next";
import ScreenPage from "@/components/arcade/ScreenPage";
import { ScheduleContent } from "@/components/sections/ScheduleSection";

export const metadata: Metadata = { title: "Schedule | SASEHacks", description: "The SASEHacks schedule." };

export default function SchedulePage() {
  return (
    <ScreenPage id="schedule" title="Schedule">
      <ScheduleContent />
    </ScreenPage>
  );
}
