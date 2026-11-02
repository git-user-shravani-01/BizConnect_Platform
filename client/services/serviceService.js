const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("businessToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken")
  );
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

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "API request failed");
  }

  return data;
};

export const getBusinessServices = async ({
  search = "",
  category = "all",
  status = "all",
  page = 1,
  limit = 7,
} = {}) => {
  const params = new URLSearchParams({
    search,
    category,
    status,
    page: String(page),
    limit: String(limit),
  });

  return request(`/services/business?${params.toString()}`);
};

export const getCategories = async () => {
  return request("/categories");
};

export const createService = async (serviceData) => {
  return request("/services", {
    method: "POST",
    body: JSON.stringify(serviceData),
  });
};

export const updateService = async (serviceId, serviceData) => {
  return request(`/services/${serviceId}`, {
    method: "PUT",
    body: JSON.stringify(serviceData),
  });
};

export const deleteService = async (serviceId) => {
  return request(`/services/${serviceId}`, {
    method: "DELETE",
  });
};

export const toggleServiceStatus = async (serviceId, status) => {
  return updateService(serviceId, {
    status,
  });
};
