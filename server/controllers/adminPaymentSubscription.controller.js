const AdminPaymentTransaction = require("../models/AdminPaymentTransaction");

function metrics(rows) {
  const paid = rows.filter((x) => x.status === "Paid");
  const totalRevenue = paid.reduce((s, x) => s + Number(x.amount || 0), 0);
  const subscriptionRevenue = paid
    .filter((x) => x.type === "Subscription")
    .reduce((s, x) => s + Number(x.amount || 0), 0);
  const addOnRevenue = paid
    .filter((x) => x.type === "Add On")
    .reduce((s, x) => s + Number(x.amount || 0), 0);
  const oneTimeRevenue = paid
    .filter((x) => x.type === "Plan Upgrade")
    .reduce((s, x) => s + Number(x.amount || 0), 0);
  const activeSubscriptions = rows.filter(
    (x) => x.type === "Subscription" && x.status === "Paid",
  ).length;
  const newSubscriptions = rows.filter((x) => x.type === "Subscription").length;
  const failedTransactions = rows.filter((x) => x.status === "Failed").length;
  const refundsThisMonth = rows
    .filter((x) => x.status === "Refunded")
    .reduce((s, x) => s + Number(x.amount || 0), 0);
  return {
    totalRevenue,
    totalTransactions: rows.length,
    activeSubscriptions,
    newSubscriptions,
    failedTransactions,
    refundsThisMonth,
    subscriptionRevenue,
    addOnRevenue,
    oneTimeRevenue,
  };
}

function csvEscape(v) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}

exports.getPaymentsDashboard = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 10)));
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();
    const type = String(req.query.type || "").trim();

    const filter = {};
    if (status && status !== "All Status") filter.status = status;
    if (type && type !== "All Types") filter.type = type;
    if (search) {
      filter.$or = [
        { transactionId: new RegExp(search, "i") },
        { customerName: new RegExp(search, "i") },
        { plan: new RegExp(search, "i") },
        { paymentDetail: new RegExp(search, "i") },
      ];
    }

    const [data, total, allRows] = await Promise.all([
      AdminPaymentTransaction.find(filter)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AdminPaymentTransaction.countDocuments(filter),
      AdminPaymentTransaction.find({}).sort({ date: -1 }).limit(5000).lean(),
    ]);

    const base = metrics(allRows);
    const counts = {
      all: allRows.length,
      paid: allRows.filter((x) => x.status === "Paid").length,
      pending: allRows.filter((x) => x.status === "Pending").length,
      failed: allRows.filter((x) => x.status === "Failed").length,
      refunded: allRows.filter((x) => x.status === "Refunded").length,
    };

    res.json({
      success: true,
      data,
      stats: {
        ...base,
        total: Number(total),
        totalPages: Math.max(1, Math.ceil(total / limit)),
        subscribers: allRows.length,
        recent: allRows.slice(0, 5),
      },
      counts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Admin payments dashboard error:", error);
    res
      .status(500)
      .json({
        success: false,
        message: "Unable to load payments and subscriptions",
      });
  }
};

exports.createSubscription = async (req, res) => {
  try {
    const body = req.body || {};
    const count = await AdminPaymentTransaction.countDocuments();
    const tx = await AdminPaymentTransaction.create({
      transactionId: `TXN-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`,
      customerName: body.customerName,
      customerType: body.customerType || "Business",
      location: body.location || "India",
      type: "Subscription",
      plan: body.plan || "Standard Business",
      item: "1 Year",
      amount: Number(body.amount || 0),
      status: "Paid",
      paymentMethod: body.paymentMethod || "Razorpay",
      paymentDetail: body.paymentDetail || "",
      date: new Date(),
    });
    res.status(201).json({ success: true, data: tx });
  } catch (error) {
    console.error("Create admin subscription error:", error);
    res
      .status(400)
      .json({
        success: false,
        message: error.message || "Unable to create subscription",
      });
  }
};

exports.exportPayments = async (req, res) => {
  try {
    const rows = await AdminPaymentTransaction.find({})
      .sort({ date: -1 })
      .lean();
    const lines = [
      [
        "Transaction ID",
        "Business / User",
        "Type",
        "Plan / Item",
        "Amount",
        "Status",
        "Payment Method",
        "Date",
      ]
        .map(csvEscape)
        .join(","),
      ...rows.map((x) =>
        [
          x.transactionId,
          x.customerName,
          x.type,
          `${x.plan} ${x.item || ""}`.trim(),
          x.amount,
          x.status,
          `${x.paymentMethod} ${x.paymentDetail || ""}`.trim(),
          x.date?.toISOString?.() || "",
        ]
          .map(csvEscape)
          .join(","),
      ),
    ];
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="bizconnect-payment-transactions.csv"',
    );
    res.send(lines.join("\n"));
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Unable to export transactions" });
  }
};
