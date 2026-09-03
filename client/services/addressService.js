const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("businessToken")
  );
};

async function request(endpoint, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || "Address API request failed");
  }

  return data;
}

export const getAddresses = () => request("/addresses");

export const createAddress = (addressData) =>
  request("/addresses", {
    method: "POST",
    body: JSON.stringify(addressData),
  });

export const updateAddress = (addressId, addressData) =>
  request(`/addresses/${addressId}`, {
    method: "PUT",
    body: JSON.stringify(addressData),
  });

export const deleteAddress = (addressId) =>
  request(`/addresses/${addressId}`, {
    method: "DELETE",
  });

export const setDefaultAddress = (addressId) =>
  request(`/addresses/${addressId}/default`, {
    method: "PATCH",
  });
