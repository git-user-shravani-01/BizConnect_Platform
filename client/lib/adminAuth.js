export function readStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      localStorage.getItem("user") ||
      localStorage.getItem("currentUser") ||
      sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function decodeJwt(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
}

export function getAdminIdentity() {
  if (typeof window === "undefined") return null;
  const user = readStoredUser();
  const token =
    localStorage.getItem("token") || localStorage.getItem("accessToken");
  const jwtUser = token ? decodeJwt(token) : null;
  const merged = { ...(jwtUser || {}), ...(user || {}) };
  const role = String(
    merged.role || merged.userRole || merged.accountType || "",
  ).toLowerCase();
  const email = String(merged.email || merged.user_email || "").toLowerCase();
  const adminEmail = String(
    process.env.NEXT_PUBLIC_ADMIN_EMAIL || "",
  ).toLowerCase();
  const isAdminRole = [
    "admin",
    "super_admin",
    "super admin",
    "administrator",
  ].includes(role);
  const isConfiguredAdmin = adminEmail && email === adminEmail;
  return {
    ...merged,
    isAdmin: Boolean(isAdminRole || isConfiguredAdmin),
    token,
  };
}

export function isAdminAuthenticated() {
  const identity = getAdminIdentity();
  return Boolean(identity?.token && identity?.isAdmin);
}

export function redirectNonAdmin(router) {
  if (typeof window === "undefined") return true;
  const identity = getAdminIdentity();
  if (!identity?.token) {
    router.replace("/login?next=/admin/dashboard");
    return false;
  }
  if (!identity.isAdmin) {
    router.replace("/user/profile");
    return false;
  }
  return true;
}

export function logoutAdmin(router) {
  if (typeof window !== "undefined") {
    ["token", "accessToken", "user", "currentUser"].forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
  }
  router.replace("/login");
}
