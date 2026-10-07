const Order = require("../models/Order");
const Product = require("../models/Product");

// ============================================================
// CREATE ORDER
// ============================================================

exports.createOrder = async (req, res) => {
  try {
    const {
      customer,
      deliveryAddress,
      items,
      paymentMethod = "cod",
    } = req.body;

    console.log("=================================");
    console.log("CREATE ORDER REQUEST");
    console.log("=================================");
    console.log("Customer:", customer);
    console.log("Delivery Address:", deliveryAddress);
    console.log("Items:", items);
    console.log("Payment Method:", paymentMethod);

    // ========================================================
    // CUSTOMER VALIDATION
    // ========================================================

    if (!customer?.fullName || !customer?.email || !customer?.mobile) {
      return res.status(400).json({
        success: false,
        message: "Customer details are required",
      });
    }

    // ========================================================
    // DELIVERY ADDRESS VALIDATION
    // ========================================================

    if (
      !deliveryAddress?.address ||
      !deliveryAddress?.city ||
      !deliveryAddress?.state ||
      !deliveryAddress?.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Complete delivery address is required",
      });
    }

    // ========================================================
    // CART VALIDATION
    // ========================================================

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // ========================================================
    // PAYMENT METHOD
    // ========================================================

    const normalizedPaymentMethod = String(
      paymentMethod || "cod",
    ).toLowerCase();

    if (!["cod", "upi", "card"].includes(normalizedPaymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // ========================================================
    // PRODUCT IDS
    // ========================================================

    const productIds = items.map((item) => item.productId || item.id);

    if (productIds.some((id) => !id || String(id).trim() === "")) {
      return res.status(400).json({
        success: false,
        message: "Invalid product in cart",
      });
    }

    // ========================================================
    // FIND PRODUCTS
    // ========================================================

    const products = await Product.find({
      _id: { $in: productIds },
      status: true,
    }).lean();

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products are no longer available",
      });
    }

    // ========================================================
    // BUILD ORDER ITEMS
    // ========================================================

    const orderItems = [];

    for (const item of items) {
      const productId = String(item.productId || item.id);

      const product = products.find((p) => String(p._id) === productId);

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product ${productId} not found`,
        });
      }

      const quantity = Math.max(1, Number(item.quantity || 1));

      // ======================================================
      // STOCK CHECK
      // ======================================================

      if (Number(product.stock || 0) < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.productName} has insufficient stock`,
        });
      }

      const price = Number(product.price || 0);

      orderItems.push({
        product: product._id,

        name: product.productName || product.name || "Product",

        price,

        quantity,

        image: product.images?.[0] || "",

        business: product.businessName || "",
      });
    }

    // ========================================================
    // PRICE CALCULATION
    // ========================================================

    const subtotal = orderItems.reduce(
      (total, item) =>
        total + Number(item.price || 0) * Number(item.quantity || 0),
      0,
    );

    // Free delivery for ₹699 and above
    const deliveryCharge = subtotal >= 699 ? 0 : 49;

    const totalAmount = subtotal + deliveryCharge;

    // ========================================================
    // ORDER NUMBER
    // ========================================================

    const orderNumber =
      "BC-" +
      Date.now().toString().slice(-8) +
      Math.floor(100 + Math.random() * 900);

    // ========================================================
    // CREATE ORDER
    // ========================================================

    const order = await Order.create({
      orderNumber,

      customer: {
        user: req.user?.id || req.user?._id || null,

        fullName: customer.fullName.trim(),

        email: customer.email.trim().toLowerCase(),

        mobile: customer.mobile.trim(),
      },

      // IMPORTANT:
      // Order model calls this deliveryAddress.
      deliveryAddress: {
        address: deliveryAddress.address.trim(),

        state: deliveryAddress.state.trim(),

        city: deliveryAddress.city.trim(),

        pincode: deliveryAddress.pincode.trim(),
      },

      items: orderItems,

      subtotal,

      deliveryCharge,

      totalAmount,

      // IMPORTANT:
      // Model enum = cod / upi / card
      paymentMethod: normalizedPaymentMethod,

      paymentStatus: "Pending",

      orderStatus: "Placed",
    });

    // ========================================================
    // REDUCE STOCK
    // ========================================================

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: {
          stock: -item.quantity,
        },
      });
    }

    // ========================================================
    // SUCCESS
    // ========================================================

    console.log("ORDER CREATED:", order.orderNumber);

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",

      data: {
        orderId: order._id,

        orderNumber: order.orderNumber,

        subtotal: order.subtotal,

        deliveryCharge: order.deliveryCharge,

        totalAmount: order.totalAmount,

        orderStatus: order.orderStatus,

        paymentMethod: order.paymentMethod,

        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place order",
      error: error.message,
    });
  }
};

// ============================================================
// GET SINGLE ORDER
// ============================================================

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.product")
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("GET ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load order",
    });
  }
};

// ============================================================
// GET MY ORDERS
// ============================================================

exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Login required",
      });
    }

    const orders = await Order.find({
      "customer.user": userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("GET MY ORDERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load orders",
    });
  }
};
