import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

/**
 * CREATE ORDER
 * - Stock check
 * - Atomic stock decrease
 */
export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: "Order items are required" });
    }

    let totalAmount = 0;
    const preparedItems = [];

    const productIds = items.map((item) => item.product);

    const products = await Product.find({
      _id: { $in: productIds },
    }).session(session);

    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.product);

      if (!product) {
        throw new Error("Product not found");
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      totalAmount += product.price * item.quantity;

      preparedItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      });
    }

    const order = await Order.create(
      [
        {
          items: preparedItems,
          totalAmount,
          status: "pending",
        },
      ],
      { session }
    );

    for (const item of preparedItems) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity } },
        { session }
      );
    }

    await session.commitTransaction();
    session.endSession();

    res.status(201).json(order[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    res.status(400).json({ message: err.message });
  }
};

/**
 * GET ALL ORDERS
 */
export const getOrders = async (req, res) => {
  const orders = await Order.find()
    .populate("items.product", "name price")
    .sort({ createdAt: -1 });

  res.json(orders);
};

/**
 * GET ORDER BY ID
 */
export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "items.product",
    "name price"
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json(order);
};

/**
 * UPDATE ORDER STATUS
 * - completed → nothing
 * - cancelled → stock rollback
 */
export const updateOrderStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { status } = req.body;
    const allowedStatuses = ["pending", "completed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findById(req.params.id).session(session);

    if (!order) {
      throw new Error("Order not found");
    }

    // Eğer cancelled yapılıyorsa → stok geri ekle
    if (order.status !== "cancelled" && status === "cancelled") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { stock: item.quantity } },
          { session }
        );
      }
    }

    order.status = status;
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json(order);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    res.status(400).json({ message: err.message });
  }
};
