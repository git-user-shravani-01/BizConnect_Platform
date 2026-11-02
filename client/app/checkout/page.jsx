"use client";

import Link from "next/link";
import { useState } from "react";
import {
  MapPin,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  Truck,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { API_ORIGIN } from "@/services/apiConfig";
import "./checkout.css";

const API_URL = API_ORIGIN;

const statesAndCities = {
  Maharashtra: [
    "Pune",
    "Mumbai",
    "Nagpur",
    "Nashik",
    "Aurangabad",
    "Kolhapur",
    "Thane",
    "Navi Mumbai",
  ],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  Delhi: ["New Delhi"],
  Telangana: ["Hyderabad", "Warangal"],
  TamilNadu: ["Chennai", "Coimbatore", "Madurai"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur"],
  UttarPradesh: ["Lucknow", "Kanpur", "Noida", "Agra"],
  WestBengal: ["Kolkata", "Howrah", "Durgapur"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode"],
  MadhyaPradesh: ["Bhopal", "Indore", "Gwalior"],
  Goa: ["Panaji", "Margao"],
};

export default function CheckoutPage() {
  const { cartItems, cartCount, cartTotal, clearCart } = useCart();

  /*
   * IMPORTANT:
   * These values MUST match the Order model enum:
   * cod, upi, card
   */
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    address: "",
    state: "",
    city: "",
    pincode: "",
  });

  const [placedOrder, setPlacedOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const formatPrice = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "state" ? { city: "" } : {}),
    }));
  };

  const availableCities = formData.state
    ? statesAndCities[formData.state] || []
    : [];

  /*
   * MUST MATCH BACKEND
   * Backend gives free delivery at ₹699.
   */
  const deliveryCharge = cartTotal >= 699 ? 0 : 49;

  const finalTotal = cartTotal + deliveryCharge;

  // ============================================================
  // PLACE ORDER
  // ============================================================

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    // ----------------------------------------------------------
    // CART VALIDATION
    // ----------------------------------------------------------

    if (!cartItems || cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    // ----------------------------------------------------------
    // DELIVERY VALIDATION
    // ----------------------------------------------------------

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.mobile.trim() ||
      !formData.address.trim() ||
      !formData.state.trim() ||
      !formData.city.trim() ||
      !formData.pincode.trim()
    ) {
      alert("Please fill all delivery details.");
      return;
    }

    // ----------------------------------------------------------
    // MOBILE VALIDATION
    // ----------------------------------------------------------

    if (!/^[0-9]{10}$/.test(formData.mobile)) {
      alert("Please enter a valid 10 digit mobile number.");
      return;
    }

    // ----------------------------------------------------------
    // PINCODE VALIDATION
    // ----------------------------------------------------------

    if (!/^[0-9]{6}$/.test(formData.pincode)) {
      alert("Please enter a valid 6 digit pincode.");
      return;
    }

    // ----------------------------------------------------------
    // EMAIL VALIDATION
    // ----------------------------------------------------------

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      /*
       * THIS PAYLOAD NOW MATCHES Order.js EXACTLY:
       *
       * customer
       * deliveryAddress
       * items
       * paymentMethod
       */

      const payload = {
        customer: {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          mobile: formData.mobile.trim(),
        },

        deliveryAddress: {
          address: formData.address.trim(),
          state: formData.state.trim(),
          city: formData.city.trim(),
          pincode: formData.pincode.trim(),
        },

        items: cartItems.map((item) => ({
          productId: item.productId || item.id,
          quantity: Number(item.quantity || 1),
        })),

        // MUST be lowercase because Order.js enum is:
        // ["cod", "upi", "card"]
        paymentMethod,
      };

      console.log("=================================");
      console.log("PLACING ORDER");
      console.log("=================================");
      console.log(payload);

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      let result;

      try {
        result = await response.json();
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      console.log("ORDER API RESPONSE:", result);

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to place order. Please try again.",
        );
      }

      console.log("ORDER CREATED:", result.data);

      // Empty cart only AFTER successful order
      clearCart();

      setPlacedOrder(result.data);
    } catch (error) {
      console.error("ORDER ERROR:", error);

      alert(error?.message || "Something went wrong while placing your order.");
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SUCCESS SCREEN
  // ============================================================

  if (placedOrder) {
    return (
      <main className="checkout-page">
        <div className="checkout-success">
          <div className="success-icon">
            <CheckCircle2 size={46} />
          </div>

          <h1>Order Placed Successfully!</h1>

          <p>
            Thank you for shopping with BizConnect. Your order has been received
            successfully.
          </p>

          <div className="order-success-details">
            <div>
              <span>Order Number</span>
              <strong>{placedOrder.orderNumber}</strong>
            </div>

            <div>
              <span>Total Amount</span>
              <strong>{formatPrice(placedOrder.totalAmount)}</strong>
            </div>

            <div>
              <span>Payment</span>
              <strong>
                {paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : paymentMethod === "upi"
                    ? "UPI"
                    : "Credit / Debit Card"}
              </strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{placedOrder.orderStatus}</strong>
            </div>
          </div>

          <div className="success-actions">
            <Link href="/products" className="checkout-primary-btn">
              Continue Shopping
            </Link>

            <Link href="/" className="checkout-secondary-btn">
              Go to Homepage
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ============================================================
  // CHECKOUT PAGE
  // ============================================================

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        {/* HEADER */}

        <div className="checkout-header">
          <div>
            <Link href="/cart" className="checkout-back">
              ← Back to Cart
            </Link>

            <h1>Checkout</h1>

            <p>Complete your details to place your order.</p>
          </div>

          <div className="checkout-secure">
            <ShieldCheck size={20} />
            <span>Secure Checkout</span>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="checkout-grid">
            {/* =================================================
                LEFT SIDE
            ================================================= */}

            <div className="checkout-left">
              {/* DELIVERY DETAILS */}

              <section className="checkout-card">
                <div className="checkout-card-heading">
                  <div className="checkout-heading-icon">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h2>Delivery Details</h2>
                    <p>Where should we deliver your order?</p>
                  </div>
                </div>

                <div className="checkout-form-grid">
                  {/* FULL NAME */}

                  <div className="form-group">
                    <label htmlFor="fullName">Full Name</label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  {/* EMAIL */}

                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="Enter your email address"
                      required
                    />
                  </div>

                  {/* MOBILE */}

                  <div className="form-group">
                    <label htmlFor="mobile">Mobile Number</label>

                    <input
                      id="mobile"
                      name="mobile"
                      type="tel"
                      value={formData.mobile}
                      onChange={(e) =>
                        updateField(
                          "mobile",
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        )
                      }
                      placeholder="10 digit mobile number"
                      maxLength={10}
                      required
                    />
                  </div>

                  {/* ADDRESS */}

                  <div className="form-group form-group-full">
                    <label htmlFor="address">Complete Address</label>

                    <textarea
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      placeholder="House/Flat No., Street, Area"
                      rows={4}
                      required
                    />
                  </div>

                  {/* STATE */}

                  <div className="form-group">
                    <label htmlFor="state">State</label>

                    <select
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={(e) => updateField("state", e.target.value)}
                      required
                    >
                      <option value="">Select State</option>

                      {Object.keys(statesAndCities).map((state) => (
                        <option key={state} value={state}>
                          {state.replace(/([A-Z])/g, " $1").trim()}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* CITY */}

                  <div className="form-group">
                    <label htmlFor="city">City</label>

                    <select
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      disabled={!formData.state}
                      required
                    >
                      <option value="">
                        {formData.state ? "Select City" : "Select State First"}
                      </option>

                      {availableCities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* PINCODE */}

                  <div className="form-group">
                    <label htmlFor="pincode">Pincode</label>

                    <input
                      id="pincode"
                      name="pincode"
                      type="text"
                      value={formData.pincode}
                      onChange={(e) =>
                        updateField(
                          "pincode",
                          e.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                      placeholder="6 digit pincode"
                      maxLength={6}
                      required
                    />
                  </div>
                </div>
              </section>

              {/* PAYMENT */}

              <section className="checkout-card">
                <div className="checkout-card-heading">
                  <div className="checkout-heading-icon">
                    <CreditCard size={22} />
                  </div>

                  <div>
                    <h2>Payment Method</h2>
                    <p>Select how you want to pay.</p>
                  </div>
                </div>

                <div className="payment-options">
                  {/* COD */}

                  <label
                    className={`payment-option ${
                      paymentMethod === "cod" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                    />

                    <div className="payment-option-content">
                      <strong>Cash on Delivery</strong>

                      <span>Pay when your order arrives.</span>
                    </div>

                    {paymentMethod === "cod" && (
                      <CheckCircle2 className="payment-check" size={22} />
                    )}
                  </label>

                  {/* UPI */}

                  <label
                    className={`payment-option ${
                      paymentMethod === "upi" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={paymentMethod === "upi"}
                      onChange={() => setPaymentMethod("upi")}
                    />

                    <div className="payment-option-content">
                      <strong>UPI</strong>

                      <span>
                        UPI payment integration can be connected next.
                      </span>
                    </div>

                    {paymentMethod === "upi" && (
                      <CheckCircle2 className="payment-check" size={22} />
                    )}
                  </label>

                  {/* CARD */}

                  <label
                    className={`payment-option ${
                      paymentMethod === "card" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                    />

                    <div className="payment-option-content">
                      <strong>Credit / Debit Card</strong>

                      <span>
                        Card payment integration can be connected next.
                      </span>
                    </div>

                    {paymentMethod === "card" && (
                      <CheckCircle2 className="payment-check" size={22} />
                    )}
                  </label>
                </div>
              </section>
            </div>

            {/* =================================================
                RIGHT SIDE
            ================================================= */}

            <aside className="checkout-right">
              <section className="checkout-card order-summary">
                <div className="checkout-card-heading">
                  <div className="checkout-heading-icon">
                    <ShoppingBag size={22} />
                  </div>

                  <div>
                    <h2>Order Summary</h2>
                    <p>
                      {cartCount} {cartCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                {/* PRODUCTS */}

                <div className="checkout-products">
                  {cartItems.map((item) => (
                    <div className="checkout-product" key={item.id}>
                      <div className="checkout-product-image">
                        <img
                          src={item.image || "/images/placeholder-product.png"}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src =
                              "/images/placeholder-product.png";
                          }}
                        />
                      </div>

                      <div className="checkout-product-info">
                        <h3>{item.name}</h3>

                        <p>Qty: {item.quantity}</p>

                        <strong>
                          {formatPrice(
                            Number(item.price || 0) *
                              Number(item.quantity || 1),
                          )}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                {/* PRICE */}

                <div className="price-breakdown">
                  <div>
                    <span>Subtotal</span>

                    <strong>{formatPrice(cartTotal)}</strong>
                  </div>

                  <div>
                    <span>Delivery</span>

                    <strong
                      className={deliveryCharge === 0 ? "free-delivery" : ""}
                    >
                      {deliveryCharge === 0
                        ? "FREE"
                        : formatPrice(deliveryCharge)}
                    </strong>
                  </div>

                  <div className="price-total">
                    <span>Total</span>

                    <strong>{formatPrice(finalTotal)}</strong>
                  </div>
                </div>

                {/* PLACE ORDER */}

                <button
                  type="submit"
                  className="place-order-btn"
                  disabled={loading || !cartItems.length}
                >
                  {loading ? (
                    <>
                      <span className="button-spinner" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={20} />
                      Place Order
                    </>
                  )}
                </button>

                <div className="secure-note">
                  <ShieldCheck size={17} />

                  <span>Your information is securely processed.</span>
                </div>
              </section>

              {/* BENEFITS */}

              <div className="checkout-benefits">
                <div className="benefit-item">
                  <Truck size={21} />

                  <div>
                    <strong>Reliable Delivery</strong>

                    <span>Your order will be delivered safely.</span>
                  </div>
                </div>

                <div className="benefit-item">
                  <ShieldCheck size={21} />

                  <div>
                    <strong>Secure Checkout</strong>

                    <span>Your personal information is protected.</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </main>
  );
}
