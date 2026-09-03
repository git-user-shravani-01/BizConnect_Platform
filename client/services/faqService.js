const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("accessToken")
  );
};

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",

      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),

      ...(options.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Something went wrong");
  }

  return data;
};

// GET FAQs
export const getFAQs = async (category = "", search = "") => {
  const params = new URLSearchParams();

  if (category && category !== "All") {
    params.append("category", category);
  }

  if (search) {
    params.append("search", search);
  }

  const query = params.toString();

  return request(`/faqs${query ? `?${query}` : ""}`);
};

// GET categories
export const getFAQCategories = async () => {
  return request("/faqs/categories");
};

// GET single FAQ
export const getFAQById = async (id) => {
  return request(`/faqs/${id}`);
};

// CREATE FAQ
export const createFAQ = async (faqData) => {
  return request("/faqs", {
    method: "POST",
    body: JSON.stringify(faqData),
  });
};

// UPDATE FAQ
export const updateFAQ = async (id, faqData) => {
  return request(`/faqs/${id}`, {
    method: "PATCH",
    body: JSON.stringify(faqData),
  });
};

// DELETE FAQ
export const deleteFAQ = async (id) => {
  return request(`/faqs/${id}`, {
    method: "DELETE",
  });
};
