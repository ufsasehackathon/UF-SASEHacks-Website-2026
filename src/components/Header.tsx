import { getCurrentRole } from "@/lib/session";
import { ROLE_HOME } from "@/lib/roles";
import { LOGIN_ENABLED } from "@/lib/constants";
import HeaderClient from "./HeaderClient";

export default async function Header() {
    // Login closed: no Dashboard/Sign Out, even for someone with an old session (the dashboards are blocked).
    if (!LOGIN_ENABLED) return <HeaderClient user={null} dashboardHref={null} />;

    const { user, role } = await getCurrentRole();

    // One "Dashboard" link to the role's home: /staff, /judge or /portal
    return <HeaderClient user={user} dashboardHref={role ? ROLE_HOME[role] : null} />;
}
