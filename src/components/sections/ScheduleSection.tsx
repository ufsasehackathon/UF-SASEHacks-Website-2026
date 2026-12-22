"use client";

import { useState } from "react";
import ArcadeSection from "./ArcadeSection";

type Kind = "food" | "ceremony" | "hacking" | "activity" | "event";

type ScheduleEvent = {
  time: string;
  title: string;
  kind: Kind;
  location?: string;
};

const KIND_STYLE: Record<Kind, { label: string; bar: string; text: string }> = {
  food: { label: "Food", bar: "bg-arcade-yellow", text: "text-arcade-yellow" },
  ceremony: { label: "Ceremony", bar: "bg-arcade-mint", text: "text-arcade-mint" },
  hacking: { label: "Hacking", bar: "bg-arcade-pink", text: "text-arcade-pink" },
  activity: { label: "Activity", bar: "bg-arcade-violet", text: "text-[#a98bff]" },
  event: { label: "Event", bar: "bg-[#6fa8ff]", text: "text-[#6fa8ff]" },
};

const DAYS: { id: string; label: string; events: ScheduleEvent[] }[] = [
  {
    id: "friday",
    label: "Day 1",
    events: [
      { time: "6:00 PM", title: "Check-In", kind: "event" },
      { time: "7:00 PM", title: "Opening Ceremony", kind: "ceremony" },
      { time: "7:30 PM", title: "Social", kind: "activity" },
      { time: "7:30 PM", title: "Dinner", kind: "food" },
      { time: "8:00 PM", title: "Hacking Begins", kind: "hacking" },
    ],
  },
  {
    id: "saturday",
    label: "Day 2",
    events: [
      { time: "9:00 AM", title: "Breakfast", kind: "food" },
      { time: "10:00 AM", title: "Career Fair", kind: "event" },
      { time: "12:00 PM", title: "Lunch", kind: "food" },
      { time: "2:00 PM", title: "Workshop 1", kind: "activity" },
      { time: "3:00 PM", title: "Workshop 2", kind: "activity" },
      { time: "4:00 PM", title: "Workshop 3", kind: "activity" },
      { time: "5:00 PM", title: "Workshop 4", kind: "activity" },
      { time: "6:00 PM", title: "Workshop 5", kind: "activity" },
      { time: "7:00 PM", title: "Dinner", kind: "food" },
      { time: "8:30 PM", title: "Social", kind: "activity" },
    ],
  },
  {
    id: "sunday",
    label: "Day 3",
    events: [
      { time: "8:00 AM", title: "Hacking Ends", kind: "hacking" },
      { time: "8:30 AM", title: "Breakfast", kind: "food" },
      { time: "11:00 AM", title: "Project Expo + Judging", kind: "hacking" },
      { time: "1:00 PM", title: "Lunch", kind: "food" },
      { time: "2:00 PM", title: "Judging Round 2", kind: "hacking" },
      { time: "3:00 PM", title: "Final Deliberation", kind: "hacking" },
      { time: "4:00 PM", title: "Closing Ceremony", kind: "ceremony" },
    ],
  },
];

/** Schedule, shown in the Schedule cabinet's screen and in the section below. */
export function ScheduleContent() {
  const [dayId, setDayId] = useState(DAYS[0].id);
  const day = DAYS.find((d) => d.id === dayId) ?? DAYS[0];

  return (
    <div className="mx-auto max-w-3xl">
      <div role="group" aria-label="Event day" className="mb-8 flex justify-center gap-3">
        {DAYS.map((d) => {
          const selected = d.id === dayId;
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setDayId(d.id)}
              className={`rounded-full border-4 px-5 py-2 font-[family-name:var(--font-heading)] text-2xl uppercase transition-colors md:px-8 md:text-3xl ${
                selected
                  ? "border-arcade-pink bg-arcade-pink text-white"
                  : "border-arcade-violet bg-arcade-indigo text-arcade-yellow hover:border-arcade-pink"
              }`}
            >
              {d.label}
            </button>
          );
        })}
      </div>

      <ol className="space-y-3">
        {day.events.map((e, i) => {
          const style = KIND_STYLE[e.kind];
          return (
            <li key={i} className="flex items-stretch overflow-hidden rounded-xl bg-arcade-indigo">
              <span aria-hidden="true" className={`w-2 shrink-0 ${style.bar}`} />
              <span className="w-24 shrink-0 self-center px-3 font-[family-name:var(--font-body)] text-sm font-bold text-white/80 md:w-28 md:text-base">
                {e.time}
              </span>
              {/* No wrap: a long title wraps onto two lines itself, so the label stays on the right */}
              <span className="flex min-w-0 flex-1 items-center justify-between gap-x-4 py-3 pr-4">
                <span className="min-w-0 font-[family-name:var(--font-heading)] text-2xl leading-tight text-white max-[359px]:text-xl">{e.title}</span>
                <span className={`shrink-0 font-[family-name:var(--font-body)] text-sm font-bold ${style.text}`}>
                  {style.label}
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      <p className="mt-6 text-center font-[family-name:var(--font-body)] text-sm text-white/70 md:text-base">
        Schedule is subject to change. Stay tuned for updates closer to the event!
      </p>
    </div>
  );
}

export default function ScheduleSection() {
  return (
    <ArcadeSection id="schedule" title="Schedule">
      <ScheduleContent />
    </ArcadeSection>
  );
}
