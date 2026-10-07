"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  // Restore cart after refresh
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("bizconnect_cart");

      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error("Failed to restore cart:", error);
    }
  }, []);

  // Save cart whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("bizconnect_cart", JSON.stringify(cartItems));
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cartItems]);

  // ADD PRODUCT
  const addToCart = (product, quantity = 1) => {
    const productId = String(product?._id || product?.id || "");

    if (!productId) {
      console.error("Cannot add product without ID");
      return;
    }

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => String(item.id) === productId,
      );

      // Product already exists → increase quantity
      if (existingItem) {
        return previousItems.map((item) =>
          String(item.id) === productId
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item,
        );
      }

      // New product
      return [
        ...previousItems,
        {
          id: productId,
          productId,
          name:
            product.productName || product.name || product.title || "Product",
          price: Number(product.price || 0),
          originalPrice: Number(product.originalPrice || 0),
          image:
            product.images?.[0] ||
            product.image ||
            "/images/businesses/default-business.jpg",
          quantity,
          slug: product.slug || "",
          business:
            product.business?.businessName || product.businessName || "",
        },
      ];
    });
  };

  // INCREASE QUANTITY
  const increaseQuantity = (id) => {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        String(item.id) === String(id)
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item,
      ),
    );
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (id) => {
    setCartItems((previousItems) =>
      previousItems
        .map((item) =>
          String(item.id) === String(id)
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // REMOVE PRODUCT
  const removeFromCart = (id) => {
    setCartItems((previousItems) =>
      previousItems.filter((item) => String(item.id) !== String(id)),
    );
  };

  // CLEAR CART
  const clearCart = () => {
    setCartItems([]);
  };

  // TOTAL NUMBER OF ITEMS
  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  // TOTAL PRICE
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
