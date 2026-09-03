import { getAllProducts, getProductBySlug } from "@/services/productService";
const API_URL = "http://localhost:5000/api/products";

export async function getAllProducts() {
  const response = await fetch(API_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  const result = await response.json();

  return result.data;
}

export async function getProductBySlug(slug) {
  const response = await fetch(`${API_URL}/slug/${slug}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const result = await response.json();

  return result.data;
}
