import Product from "../models/Product.js";
import Order from "../models/Order.js";

export const getDashboardStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    const revenueResult = await Order.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;

    const lowStockProducts = await Product.find({
      stock: { $lte: 5 },
    }).select("name stock");

    res.json({
      totalProducts,
      totalOrders,
      totalRevenue,
      lowStockProducts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
