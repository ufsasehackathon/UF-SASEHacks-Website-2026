import HeroSection from "@/components/sections/HeroSection";
import { LOGIN_ENABLED, registrationsOpen } from "@/lib/constants";

/**
 * The home page is just the arcade room. Each cabinet (and header nav link) zooms into its screen
 * and opens its page: /about (with Meet the Team), /tracks, /schedule, /sponsors, /faq.
 */
export default function Page() {
  return (
    <div className="bg-arcade-bg">
      <HeroSection applyOpen={LOGIN_ENABLED && registrationsOpen()} />
    </div>
  );
}
