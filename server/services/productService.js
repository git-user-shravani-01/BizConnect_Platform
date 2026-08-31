const API_URL = "http://localhost:5000/api/products";

export async function getAllProducts() {
  const res = await fetch(API_URL, {
    cache: "no-store",
  });

  if (!res.ok) return [];

  const data = await res.json();

  return data.data;
}

export async function getProductBySlug(slug) {
  const res = await fetch(`${API_URL}/slug/${slug}`, {
    cache: "no-store",
  });

  if (!res.ok) return null;

  const data = await res.json();

  return data.data;
}
