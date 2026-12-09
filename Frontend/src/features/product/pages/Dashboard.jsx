import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import ProductCard from "../components/ProductCard.jsx";
import { DUMMY_PRODUCTS } from "../../../utils/dummyProducts";
import StatCard from "../components/StatCard.jsx";

const Dashboard = () => {
  const navigate = useNavigate();
  const { handleGetSellerProduct } = useProduct();
  const products = useSelector((state) => state.product.sellerProducts);
  const user = useSelector(state => state.auth.user)
  useEffect(() => {
    const loadProducts = async () => {
      try {
        await handleGetSellerProduct();
      } catch (err) {
        console.error("Failed to load seller products:", err);
      }
    };
    loadProducts();
  }, []);

  const totalProducts = products.length;
  const totalCatalogValue = products.reduce(
    (acc, p) => acc + (p.price?.amount || 0),
    0,
  );
  const averagePrice =
    totalProducts > 0 ? totalCatalogValue / totalProducts : 0;
  // The API returns no `status` field, so all fetched products are treated
  // as active listings.
  const activeListings = totalProducts;

  // Fallback to dummy product data when no real products are available
  const displayProducts = products.length > 0 ? products : DUMMY_PRODUCTS;

  // const handleViewProduct = (id) => {
  //   navigate(`/seller/products/${id}`);
  // };

  // const handleEditProduct = (id, e) => {
  //   e.stopPropagation();
  //   navigate(`/seller/products/${id}/edit`);
  // };

  // const handleDeleteProduct = (id, e) => {
  //   e.stopPropagation();
  //   if (window.confirm("Are you sure you want to delete this product?")) {
  //     navigate(`/seller/products/${id}/delete`);
  //   }
  // };

  return (
    <div className="min-h-screen bg-background text-on-background font-body antialiased overflow-hidden selection:bg-primary selection:text-on-primary">
      <div className="flex h-screen">
        <aside className="fixed inset-y-0 left-0 z-20 h-screen lg:w-64 border-r border-outline-variant/50 bg-surface/95 backdrop-blur shrink-0">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-4 sm:p-5 shrink-0">
              <Link
                to="/"
                className="font-headline text-lg sm:text-xl font-normal uppercase tracking-[0.24em] text-on-surface block"
              >
                SNITCH
              </Link>
            </div>

            <nav className="flex-1 p-2">
              {[
                {
                  name: "Dashboard",
                  icon: "dashboard",
                  path: "/seller/dashboard",
                  active: true,
                },
                {
                  name: "Products",
                  icon: "inventory_2",
                  path: "/seller/products",
                  active: false,
                },
                {
                  name: "Orders",
                  icon: "shopping_bag",
                  path: "/seller/orders",
                  active: false,
                },
                {
                  name: "Analytics",
                  icon: "bar_chart",
                  path: "/seller/analytics",
                  active: false,
                },
                {
                  name: "Settings",
                  icon: "settings",
                  path: "/seller/settings",
                  active: false,
                },
              ].map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={(e) => {
                    if (!item.active) e.preventDefault();
                  }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    item.active
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {item.icon}
                  </span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>

            <div className="border-t border-outline-variant/50 shrink-0">
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <span
                    className={`material-symbols-outlined text-[18px] text-on-surface-variant`}
                  >
                    person
                  </span>
                  <div>
                    <p className="font-body capitalize text-sm font-medium text-on-surface">
                     {user.name}
                    </p>
                    <p className="font-body text-xs text-on-surface-variant/75">
                      {user.email}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 lg:ml-64">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
                Snitch Atelier
              </p>
              <h1 className="font-headline text-2xl sm:text-[32px] font-normal tracking-[-0.01em] text-on-surface">
                Seller Dashboard
              </h1>
            </div>
            <Link
              to="/seller/create-product"
              className="flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary font-body text-[11px] font-medium uppercase tracking-[0.16em] px-5 py-2.5 rounded transition-colors duration-200"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              <span>Add Product</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatCard
              label="Total Products"
              value={totalProducts}
              icon="inventory_2"
              color="bg-primary-fixed text-on-primary border-outline-variant/50"
            />
            <StatCard
              label="Catalog Value"
              value={new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
              }).format(totalCatalogValue)}
              icon="payments"
              color="bg-emerald-50 text-emerald-700 border-emerald-100"
            />
            <StatCard
              label="Average Price"
              value={new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
              }).format(averagePrice)}
              icon="trending_up"
              color="bg-amber-50 text-amber-700 border-amber-100"
            />
            <StatCard
              label="Active Listings"
              value={activeListings}
              icon="check_circle"
              color="bg-surface-container-low text-on-surface border-outline-variant/50"
            />
          </div>

          <section className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg sm:text-xl font-normal text-on-surface">
                My Products
              </h2>
              <span className="font-body text-xs text-on-surface-variant">
                {totalProducts} item{totalProducts !== 1 ? "s" : ""} in your
                catalog
              </span>
            </div>

            {displayProducts.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {displayProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    // onView={() => handleViewProduct(product.id)}
                    // onEdit={(e) => handleEditProduct(product.id, e)}
                    // onDelete={(e) => handleDeleteProduct(product.id, e)}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <span className="material-symbols-outlined text-4xl sm:text-5xl text-outline/50 mb-4">
      inventory_2
    </span>
    <h3 className="font-headline text-lg font-normal text-on-surface mb-2">
      No products yet
    </h3>
    <p className="font-body text-sm text-on-surface-variant mb-6 max-w-sm mx-auto">
      Start by adding your first product to the Snitch catalog.
    </p>
    <Link
      to="/seller/create-product"
      className="bg-primary hover:bg-primary-container text-on-primary font-body text-[11px] font-medium uppercase tracking-[0.16em] px-6 py-2.5 rounded transition-colors"
    >
      Add Product
    </Link>
  </div>
);

export default Dashboard;
