import SearchToolbar from "@/components/Search/SearchToolbar/SearchToolbar";
import Breadcrumb from "@/components/Search/Breadcrumb/Breadcrumb";

export default function CategoriesPage() {
  const categories = [
    "Restaurants",
    "Hospitals",
    "Hotels",
    "Automobiles",
    "Education",
    "Real Estate",
    "Electronics",
    "Fashion",
    "Beauty",
    "Groceries",
    "Home Services",
    "Travel",
  ];

  return (
    <main className="categories-page">
      <SearchToolbar />
      <Breadcrumb />

      <section className="container py-5">
        <h1 className="mb-4">Browse Categories</h1>

        <div className="row g-4">
          {categories.map((category) => (
            <div key={category} className="col-lg-3 col-md-4 col-sm-6">
              <div className="card shadow-sm h-100 p-4 text-center">
                <h5>{category}</h5>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
