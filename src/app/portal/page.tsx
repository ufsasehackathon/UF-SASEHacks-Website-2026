import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensureRows } from "./actions";
import Link from "next/link";
import {
  HACK_NAME,
  DATES,
  VENUE,
  CITY,
  DECISIONS_BY,
  APPLICATIONS_CLOSE,
  registrationsOpen,
  walkInsOpen,
} from "@/lib/constants";
import {
  registrationStatusLabels,
  isProfileComplete,
  hasRequiredConsents,
  type RegistrationStatus,
} from "@/lib/validation";
import RsvpButtons from "@/components/portal/RsvpButtons";
import WalkInCard from "@/components/portal/WalkInCard";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "long", timeStyle: "short" }) + " ET";

export default async function PortalPage() {
  await ensureRows();

  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const { data: reg } = await supabase
    .from("registrations")
    .select("status, editing_locked, resume_url, resume_updated_at, submitted_at, rsvp_deadline, accuracy_agreement, terms_and_conditions, code_of_conduct, can_photograph, share_resume_with_companies, mlh_code_of_conduct, mlh_data_sharing, mlh_communications")
    .eq("user_id", user?.id ?? "")
    .maybeSingle();

  // No registration row = they haven't clicked Apply yet (shown like a draft, minus the checklist)
  const status = (reg?.status ?? "draft") as RegistrationStatus;
  const locked = reg?.editing_locked ?? false;
  const name = profile?.first_name || profile?.full_name || "";
  const rsvpOverdue = status === "accepted" && reg?.rsvp_deadline && Date.now() > Date.parse(reg.rsvp_deadline);
  // During the event, anyone not attending or already waiting can get ready for the on-site waitlist
  const walkIn = walkInsOpen() && status !== "confirmed" && status !== "waitlist";

  // Draft checklist. Profile/consents are only saved when the form is submitted, so these
  // mostly matter for someone whose submit failed partway (e.g. on the resume step).
  const checklist = [
    { label: "Profile", done: isProfileComplete(profile) },
    { label: "Agreements", done: hasRequiredConsents(reg) },
    { label: "Resume", done: !!reg?.resume_url },
  ];
  const started = !!reg;
  const msLeft = Date.parse(APPLICATIONS_CLOSE) - Date.now();
  const daysLeft = Math.floor(msLeft / 86_400_000);
  const hoursLeft = Math.floor(msLeft / 3_600_000);
  const timeLeft = daysLeft >= 1 ? `${daysLeft} day${daysLeft === 1 ? "" : "s"}` : `${Math.max(hoursLeft, 0)} hour${hoursLeft === 1 ? "" : "s"}`;

  const getStatusColor = (status: RegistrationStatus) => {
    switch (status) {
      case "accepted":
      case "confirmed":
        return "from-green-500 to-emerald-600";
      case "waitlist":
        return "from-yellow-500 to-orange-600";
      case "rejected":
      case "declined":
        return "from-gray-400 to-gray-600";
      default:
        return "from-blue-500 to-indigo-600";
    }
  };

  const getStatusIcon = (status: RegistrationStatus) => {
    switch (status) {
      case "accepted":
        return "🎉";
      case "confirmed":
        return "✓";
      case "waitlist":
        return "⏳";
      case "rejected":
      case "declined":
        return "–";
      case "draft":
        return "✎";
      default:
        return "⋯";
    }
  };

  const statusCopy: Record<RegistrationStatus, { title: string; body: React.ReactNode }> = {
    draft: registrationsOpen()
      ? {
          title: started ? "Finish your application" : `Apply to ${HACK_NAME}`,
          body: <>{started ? "You haven't submitted your application yet." : "You haven't applied yet."} Applications close {fmt(APPLICATIONS_CLOSE)} (<strong>{timeLeft} left</strong>).</>,
        }
      : {
          title: "Applications are closed",
          body: <>We aren&apos;t accepting applications right now.</>,
        },
    pending: {
      title: "Application received",
      body: <>
        {reg?.submitted_at ? <>Submitted {fmt(reg.submitted_at)}. </> : null}
        Our team is reviewing applications, and decisions go out by {DECISIONS_BY}. We&apos;ll email you.
      </>,
    },
    accepted: rsvpOverdue
      ? {
          title: "RSVP deadline passed",
          body: <>The RSVP deadline has passed. Reach out to the organizers on Discord if you think this is a mistake.</>,
        }
      : {
          title: "You're in! 🎉",
          body: <>
            Congratulations, you&apos;re accepted to {HACK_NAME}! Connect Discord and confirm your spot
            {reg?.rsvp_deadline ? <> by <strong>{fmt(reg.rsvp_deadline)}</strong></> : null}, or it will go to the waitlist.
          </>,
        },
    confirmed: {
      title: "See you there!",
      body: <>You&apos;re confirmed for {HACK_NAME}, {DATES} at {VENUE} in {CITY}. Announcements happen on Discord.</>,
    },
    waitlist: {
      title: "You're on the waitlist",
      body: <>Stay nearby: once check-in closes, staff will call names from the waitlist in order.</>,
    },
    declined: {
      title: "Spot released",
      body: <>Your spot has been released. We hope to see you at a future {HACK_NAME}!</>,
    },
    rejected: {
      title: "Thank you for applying",
      body: <>We couldn&apos;t offer you a spot this year, but we&apos;d love to see you apply again next year.</>,
    },
  };

  const { title, body } = statusCopy[status];

  return (
    <div className="min-h-screen bg-[#FFE4B3] relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-20 right-10 w-64 h-64 bg-[#ebb8ce] opacity-30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-[#ebb8ce] opacity-20 rounded-full blur-3xl"></div>

      <div className="relative z-10 mx-auto max-w-screen-xl px-4 py-10">
        {/* Header */}
        <div className="mb-8 pt-18">
          <h1 className="font-[family-name:var(--font-heading)] text-5xl md:text-6xl text-[#560700]">
            Dashboard
          </h1>
          <p className="font-[family-name:var(--font-body)] text-lg text-[#560700]/70 mt-2">
            {name ? `Hi ${name}, welcome` : "Welcome"} to {HACK_NAME}
          </p>
        </div>

        {/* Lock warning */}
        {locked && status !== "draft" && (
          <div className="mb-6 rounded-2xl bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400 p-5 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 text-2xl">🔒</div>
              <div className="font-[family-name:var(--font-body)]">
                <p className="font-semibold text-yellow-900">Editing is locked</p>
                <p className="text-sm text-yellow-800 mt-1">
                  You can still view your information and resume timestamp, but editing has been disabled.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Status Card: the hacker's next step (full width when there are no Quick Actions) */}
          <div className={status === "draft" ? "relative lg:col-span-2" : "relative"}>
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#560700] to-[#ff9b5e] opacity-20 blur-xl"></div>
            <div className="relative backdrop-blur-xl bg-white/90 rounded-3xl shadow-2xl border border-[#FFE4B3]/30 p-8">
              {walkIn ? (
                <WalkInCard
                  discordUsername={profile?.discord_username ?? null}
                  hasConsents={hasRequiredConsents(reg)}
                  needsName={!profile?.first_name || !profile?.last_name}
                />
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${getStatusColor(status)} flex items-center justify-center text-white text-2xl font-bold shadow-lg`}>
                      {getStatusIcon(status)}
                    </div>
                    <div>
                      <h2 className="font-[family-name:var(--font-heading)] text-2xl text-[#560700]">
                        {title}
                      </h2>
                      <p className="font-[family-name:var(--font-body)] text-xs text-gray-600">
                        Status: {reg ? registrationStatusLabels[status] : "Not started"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="font-[family-name:var(--font-body)] text-gray-700">{body}</p>

                    {status === "draft" && registrationsOpen() && started && (
                      <ul className="flex flex-wrap gap-2 font-[family-name:var(--font-body)] text-sm">
                        {checklist.map(item => (
                          <li
                            key={item.label}
                            className={`rounded-full px-3 py-1 ${item.done ? "bg-green-100 text-green-800" : "bg-[#FFE4B3]/60 text-[#560700]/80"}`}
                          >
                            {item.done ? "✓" : "○"} {item.label}
                          </li>
                        ))}
                      </ul>
                    )}

                    {status === "draft" && registrationsOpen() && (
                      <Link
                        href="/portal/onboarding"
                        className="group w-full flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-[#560700] to-[#6b1003] text-white hover:from-[#6b1003] hover:to-[#560700] transition-all shadow-lg hover:shadow-xl"
                      >
                        <span className="font-[family-name:var(--font-body)] font-semibold">{started ? "Continue application" : "Apply"}</span>
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    )}

                    {status === "accepted" && !rsvpOverdue && (
                      <RsvpButtons status="accepted" discordUsername={profile?.discord_username ?? null} />
                    )}

                    {status === "confirmed" && (
                      <>
                        {profile?.discord_username && (
                          <div className="p-4 rounded-xl bg-[#FFE4B3]/40">
                            <p className="font-[family-name:var(--font-body)] text-gray-700 text-sm mb-1">Discord</p>
                            <p className="font-[family-name:var(--font-body)] text-sm font-semibold text-[#560700]">
                              {profile.discord_username}
                            </p>
                          </div>
                        )}
                        <RsvpButtons status="confirmed" discordUsername={profile?.discord_username ?? null} />
                      </>
                    )}

                    {reg?.resume_updated_at && status !== "draft" && (
                      <div className="p-4 rounded-xl bg-[#FFE4B3]/40">
                        <p className="font-[family-name:var(--font-body)] text-gray-700 text-sm mb-1">Resume Updated</p>
                        <p className="font-[family-name:var(--font-body)] text-sm font-medium text-[#560700]">
                          {new Date(reg.resume_updated_at).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Actions Card */}
          {status !== "draft" && (
          <div className="space-y-6">
            <div className="relative">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#ff9b5e] to-[#560700] opacity-20 blur-xl"></div>
              <div className="relative backdrop-blur-xl bg-white/90 rounded-3xl shadow-2xl border border-[#FFE4B3]/30 p-8">
                <h2 className="font-[family-name:var(--font-heading)] text-2xl text-[#560700] mb-6">
                  Quick Actions
                </h2>

                <div className="space-y-3">
                  <Link
                    href="/portal/profile"
                    className="group w-full flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-[#560700] to-[#6b1003] text-white hover:from-[#6b1003] hover:to-[#560700] transition-all shadow-lg hover:shadow-xl"
                  >
                    <span className="font-[family-name:var(--font-body)] font-semibold">
                      {locked ? "View Profile" : "Edit Profile"}
                    </span>
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>

                  <Link
                    href="/portal/resume"
                    className="group w-full flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-[#ff9b5e] to-[#ff7f3e] text-white hover:from-[#ff7f3e] hover:to-[#ff9b5e] transition-all shadow-lg hover:shadow-xl"
                  >
                    <span className="font-[family-name:var(--font-body)] font-semibold">
                      {reg?.resume_url ? "Replace Resume" : "Upload Resume"}
                    </span>
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
