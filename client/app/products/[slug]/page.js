import "./product-details.css";

import { SearchProvider } from "@/context/SearchContext";

import SearchToolbar from "@/components/Search/SearchToolbar/SearchToolbar";
import Breadcrumb from "@/components/Search/Breadcrumb/Breadcrumb";

import ProductGallery from "@/components/ProductDetails/ProductGallery/ProductGallery";
import ProductInfo from "@/components/ProductDetails/ProductInfo/ProductInfo";
import ProductEnquiry from "@/components/ProductDetails/ProductEnquiry/ProductEnquiry";
import SellerCard from "@/components/ProductDetails/SellerCard/SellerCard";
import ProductTabs from "@/components/ProductDetails/ProductTabs/ProductTabs";
import ProductDescription from "@/components/ProductDetails/ProductDescription/ProductDescription";
import ProductSpecifications from "@/components/ProductDetails/ProductSpecifications/ProductSpecifications";
import ProductReviews from "@/components/ProductDetails/ProductReviews/ProductReviews";
import SimilarProducts from "@/components/ProductDetails/SimilarProducts/SimilarProducts";
import RelatedProducts from "@/components/ProductDetails/RelatedProducts/RelatedProducts";
import ProductOffers from "@/components/ProductDetails/ProductOffers/ProductOffers";
import WhyShop from "@/components/ProductDetails/WhyShop/WhyShop";

const API_URL = "http://localhost:5000/api/products";

async function getAllProducts() {
  const response = await fetch(API_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    return [];
  }

  const result = await response.json();
  return result.data || [];
}

async function getProductBySlug(slug) {
  const response = await fetch(`${API_URL}/slug/${slug}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const result = await response.json();
  return result.data;
}

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;

  // Get Product
  const product = await getProductBySlug(slug);

  // Product Not Found
  if (!product) {
    return (
      <div style={{ padding: "60px", textAlign: "center" }}>
        <h1>404</h1>
        <p>Product not found.</p>
      </div>
    );
  }

  // Get All Products
  const allProducts = await getAllProducts();

  // Similar Products (Same Category)
  const similarProducts = allProducts.filter(
    (item) =>
      item.category?._id === product.category?._id && item._id !== product._id,
  );

  // Related Products (Same Business)
  const relatedProducts = allProducts.filter(
    (item) =>
      item.business?._id === product.business?._id && item._id !== product._id,
  );

  return (
    <SearchProvider>
      <main className="product-page">
        <SearchToolbar />

        <Breadcrumb />

        <section className="product-container">
          <div className="product-main">
            {/* LEFT */}
            <div className="product-left">
              <ProductGallery product={product} />
            </div>

            {/* CENTER */}
            <div className="product-center">
              <ProductInfo product={product} />
            </div>

            {/* RIGHT */}
            <aside className="product-right">
              <ProductEnquiry product={product} />
              <SellerCard product={product} />
            </aside>
          </div>

          <ProductTabs />

          <ProductDescription product={product} />

          <ProductSpecifications product={product} />

          <ProductReviews product={product} />

          <SimilarProducts products={similarProducts} />

          <RelatedProducts products={relatedProducts} />

          <ProductOffers product={product} />

          <WhyShop />
        </section>
      </main>
    </SearchProvider>
  );
}
