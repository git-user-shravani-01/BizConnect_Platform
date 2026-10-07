const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("businessToken");
};

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();

  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Invalid server response");
  }

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}`,
    );
  }

  return data;
};

// ==========================================
// GET TEAM MEMBERS
// ==========================================

export const getTeamMembers = async () => {
  return request("/team-permissions");
};

// ==========================================
// INVITE TEAM MEMBER
// ==========================================

export const inviteTeamMember = async (memberData) => {
  return request("/team-permissions", {
    method: "POST",
    body: JSON.stringify(memberData),
  });
};

// ==========================================
// UPDATE TEAM MEMBER
// ==========================================

export const updateTeamMember = async (memberId, memberData) => {
  return request(`/team-permissions/${memberId}`, {
    method: "PUT",
    body: JSON.stringify(memberData),
  });
};

// ==========================================
// DELETE TEAM MEMBER
// ==========================================

export const deleteTeamMember = async (memberId) => {
  return request(`/team-permissions/${memberId}`, {
    method: "DELETE",
  });
};
