"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const supabase = createSupabaseBrowserClient();
  return (
    <button
      onClick={async () => {
        await supabase.auth.signOut();
        window.location.href = "/portal";
      }}
      className="px-5 py-1.5 rounded-full font-[family-name:var(--font-heading)] text-lg leading-4 border border-arcade-mint text-arcade-mint hover:bg-arcade-mint hover:text-arcade-bg transition-all uppercase"
    >
      Sign Out
    </button>
  );
}
