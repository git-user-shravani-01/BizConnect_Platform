"use client";

import Link from "next/link";
import { ShoppingCart, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <main
      style={{
        minHeight: "80vh",
        background: "#f7faf8",
        padding: "50px 6%",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1
          style={{
            fontSize: "42px",
            fontWeight: "800",
            marginBottom: "10px",
          }}
        >
          Your Cart
        </h1>

        <p style={{ color: "#64748b", marginBottom: "35px" }}>
          {cartCount} item{cartCount !== 1 ? "s" : ""} in your cart
        </p>

        {cartItems.length === 0 ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "18px",
              padding: "70px 30px",
              textAlign: "center",
            }}
          >
            <ShoppingCart
              size={60}
              style={{
                margin: "0 auto 20px",
                color: "#0b7a45",
              }}
            />

            <h2 style={{ fontSize: "28px", marginBottom: "10px" }}>
              Your cart is empty
            </h2>

            <p style={{ color: "#64748b", marginBottom: "25px" }}>
              Add some products to your cart and they will appear here.
            </p>

            <Link
              href="/products"
              style={{
                display: "inline-block",
                background: "#087a45",
                color: "#fff",
                padding: "13px 25px",
                borderRadius: "9px",
                textDecoration: "none",
                fontWeight: "700",
              }}
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 350px",
              gap: "25px",
            }}
          >
            <section
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: "18px",
                padding: "25px",
              }}
            >
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "20px",
                    padding: "20px 0",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: "110px",
                      height: "110px",
                      objectFit: "cover",
                      borderRadius: "12px",
                      background: "#f1f5f9",
                    }}
                  />

                  <div style={{ flex: 1 }}>
                    <h2
                      style={{
                        fontSize: "20px",
                        margin: "0 0 8px",
                      }}
                    >
                      {item.name}
                    </h2>

                    {item.business && (
                      <p
                        style={{
                          margin: "0 0 8px",
                          color: "#64748b",
                        }}
                      >
                        {item.business}
                      </p>
                    )}

                    <strong style={{ fontSize: "18px" }}>
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      style={{
                        width: "34px",
                        height: "34px",
                        border: "1px solid #cbd5e1",
                        background: "#fff",
                        borderRadius: "7px",
                        cursor: "pointer",
                      }}
                    >
                      <Minus size={15} />
                    </button>

                    <strong style={{ minWidth: "25px", textAlign: "center" }}>
                      {item.quantity}
                    </strong>

                    <button
                      onClick={() => increaseQuantity(item.id)}
                      style={{
                        width: "34px",
                        height: "34px",
                        border: "1px solid #cbd5e1",
                        background: "#fff",
                        borderRadius: "7px",
                        cursor: "pointer",
                      }}
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    title="Remove"
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "#dc2626",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}

              <button
                onClick={clearCart}
                style={{
                  marginTop: "20px",
                  border: "none",
                  background: "transparent",
                  color: "#dc2626",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                Clear Cart
              </button>
            </section>

            <aside
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: "18px",
                padding: "25px",
                height: "fit-content",
              }}
            >
              <h2 style={{ marginTop: 0 }}>Order Summary</h2>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  margin: "20px 0",
                }}
              >
                <span>Items</span>
                <span>{cartCount}</span>
              </div>

              <div
                style={{
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "20px",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "22px",
                  fontWeight: "800",
                }}
              >
                <span>Total</span>
                <span>₹{Number(cartTotal).toLocaleString("en-IN")}</span>
              </div>

              <Link
                href="/checkout"
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "25px",
                  padding: "15px",
                  borderRadius: "9px",
                  background: "#087a45",
                  color: "#fff",
                  fontSize: "16px",
                  fontWeight: "700",
                  cursor: "pointer",
                  textAlign: "center",
                  textDecoration: "none",
                  boxSizing: "border-box",
                }}
              >
                Proceed to Checkout
              </Link>

              <Link
                href="/products"
                style={{
                  display: "block",
                  textAlign: "center",
                  marginTop: "18px",
                  color: "#087a45",
                  textDecoration: "none",
                  fontWeight: "600",
                }}
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
