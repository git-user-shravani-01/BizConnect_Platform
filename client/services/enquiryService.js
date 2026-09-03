const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getHeaders = () => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: "Invalid server response",
    }));

    if (!response.ok) {
      return {
        success: false,
        message: data?.message || `Request failed (${response.status})`,
        data: [],
      };
    }

    return data;
  } catch (error) {
    console.error("Enquiry API Error:", error);
    return {
      success: false,
      message: "Unable to connect to the server",
      data: [],
    };
  }
}

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const getUserValues = (user) => ({
  id: user?.id || user?._id || user?.userId || user?.profile?.id || "",
  email: normalize(user?.email || user?.profile?.email),
  mobile: normalize(user?.mobile || user?.phone || user?.profile?.mobile),
  fullName: normalize(user?.fullName || user?.name || user?.profile?.fullName),
});

const belongsToUser = (item, user) => {
  const u = getUserValues(user);
  if (!u.email && !u.mobile && !u.fullName) return true;

  const email = normalize(item?.email);
  const mobile = normalize(item?.phone || item?.mobile);
  const name = normalize(item?.customerName);

  return (
    (u.email && email === u.email) ||
    (u.mobile && mobile === u.mobile) ||
    (u.fullName && name === u.fullName)
  );
};

const normalizeStats = (items) => {
  const stats = {
    total: items.length,
    sent: items.length,
    inProgress: 0,
    replied: 0,
    closed: 0,
  };

  items.forEach((item) => {
    const status = item?.status;

    if (status === "Pending") stats.inProgress += 1;
    else if (status === "Responded" || status === "Contacted")
      stats.replied += 1;
    else if (
      status === "Closed" ||
      status === "Completed" ||
      status === "Cancelled"
    )
      stats.closed += 1;
  });

  return stats;
};

export const getUserEnquiries = async ({
  user,
  userId,
  search = "",
  status = "",
  startDate = "",
  endDate = "",
} = {}) => {
  const result = await request("/enquiries");

  if (!result?.success) return result;

  let items = Array.isArray(result.data) ? result.data : [];

  // The current Enquiry schema has no customer/user ObjectId.
  // Therefore identify the logged-in user's enquiries using email/mobile/name.
  if (user) {
    items = items.filter((item) => belongsToUser(item, user));
  }

  const q = normalize(search);
  if (q) {
    items = items.filter((item) => {
      const business = normalize(item?.business?.businessName);
      const service = normalize(item?.service?.serviceName);
      const message = normalize(item?.message);
      return (
        business.includes(q) ||
        service.includes(q) ||
        message.includes(q) ||
        normalize(item?.customerName).includes(q)
      );
    });
  }

  if (status) {
    const allowed =
      status === "Pending"
        ? ["Pending"]
        : status === "Responded"
          ? ["Responded", "Contacted"]
          : status === "Closed"
            ? ["Closed", "Completed", "Cancelled"]
            : [status];

    items = items.filter((item) => allowed.includes(item?.status));
  }

  if (startDate) {
    const start = new Date(`${startDate}T00:00:00`);
    items = items.filter((item) => new Date(item.createdAt) >= start);
  }

  if (endDate) {
    const end = new Date(`${endDate}T23:59:59.999`);
    items = items.filter((item) => new Date(item.createdAt) <= end);
  }

  return {
    success: true,
    count: items.length,
    stats: normalizeStats(items),
    data: items,
  };
};

export const getEnquiryById = (id) => {
  if (!id) {
    return Promise.resolve({
      success: false,
      message: "Enquiry ID is missing",
    });
  }
  return request(`/enquiries/${encodeURIComponent(id)}`);
};

export const createEnquiry = (payload) =>
  request("/enquiries", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateEnquiry = (id, payload) => {
  if (!id) {
    return Promise.resolve({
      success: false,
      message: "Enquiry ID is missing",
    });
  }

  return request(`/enquiries/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
};

export const deleteEnquiry = (id) => {
  if (!id) {
    return Promise.resolve({
      success: false,
      message: "Enquiry ID is missing",
    });
  }

  return request(`/enquiries/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
};
