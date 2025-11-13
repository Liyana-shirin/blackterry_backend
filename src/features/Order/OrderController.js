// 📦 Imports
const Address = require('../Address/AddressModel');
const Cart = require('../Cart/CartModel');
const Checkout = require('../Checkout/checkOutmodel');
const User = require('../User/UserModel');
const Order = require('./OrderModel');
const Product = require('../Product/ProductModel');
const mongoose = require('mongoose');

// Optional future use
// const sendEmail = require('../../../config/mailService');
// const crypto = require('crypto');

// 🧾 INITIATE ORDER (for payment setup)
exports.initiateOrder = async (req, res) => {
  const { userId, checkoutId, addressId } = req.body;

  try {
    const checkout = await Checkout.findById(checkoutId).populate("cartItems.productId");
    const address = await Address.findById(addressId);
    const user = await User.findById(userId);

    if (!checkout || !address || !user) {
      return res.status(400).json({ message: "Invalid checkout or address" });
    }

    if (!checkout.cartItems || checkout.cartItems.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Calculate total amount
    let totalAmount = 0;
    for (const cartItem of checkout.cartItems) {
      const product = cartItem.productId;
      const itemPrice = product.offerPrice || product.actualPrice;
      totalAmount += itemPrice * cartItem.quantity;
    }

    const amountInPaise = Math.round(totalAmount * 100);
    res.status(200).json({ success: true, amountInPaise, totalAmount });

  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


// 🧾 PLACE ORDER
exports.placeOrder = async (req, res) => {
  try {
    const { userId, checkoutId, addressId } = req.body;

    // Step 1: Fetch data
    const checkout = await Checkout.findById(checkoutId).populate("cartItems.productId");
    
    const address = await Address.findById(addressId);
    const user = await User.findById(userId);

    if (!checkout || !address || !user) {
      return res.status(404).json({ message: "Invalid checkout, address, or user" });
    }

    // Step 2: Validate and process items
    const validatedProducts = [];
    let totalPrice = 0;

    for (const item of checkout.cartItems) {
      const product = item.productId;

      const colorVariant = product.colors.find(c => c.color === item.color);
      if (!colorVariant) throw new Error(`Invalid color for product: ${product.title}`);

      const sizeVariant = colorVariant.sizes.find(s => s.size === item.size);
      if (!sizeVariant || sizeVariant.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.title}`);
      }

      // Deduct stock
      sizeVariant.stock -= item.quantity;
      product.totalStock -= item.quantity;
      product.orderCount = (product.orderCount || 0) + item.quantity;

      product.markModified("colors");
      await product.save();

      const itemPrice = product.offerprice || product.actualprice;
      totalPrice += item.quantity * itemPrice;
          
      
      validatedProducts.push({
        productId: product._id,
        quantity: item.quantity,
        price: item.price,
        color: item.color,
        size: item.size,
      });
    }

    // Step 3: Prepare shipping address
    const shippingAddress = {
      name: `${address.firstName} ${address.lastName}`,
      phone: address.number,
      address: address.address,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
    };

    // Step 4: Create order
    const newOrder = new Order({
      userId,
      products: validatedProducts,
      shippingAddress,
      totalPrice,
      discountedAmount: checkout.discountedPrice,
      finalPayableAmount: checkout.totalPrice,
      paymentMethod: "Online",
      paymentStatus: "Paid",
      status: "Pending",
    });

    await newOrder.save();

    // Step 5: Clean up
    await Cart.deleteOne({ userId });
    await Checkout.deleteOne({ _id: checkoutId });

    res.status(200).json({
      success: true,
      message: "Order placed successfully",
      orderId: newOrder._id,
    });

  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  }
};


// 🧾 GET USER ORDERS
exports.getUserOrders = async (req, res) => {
  try {
    const userId = req.user.userId;

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .populate({
        path: 'products.productId',
        model: 'product',
        select: 'title offerPrice description images',
      });

    res.status(200).json({ orders });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// 🧾 GET ORDER BY ID
exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId)
      .populate({
        path: 'products.productId',
        model: 'Product',
        select: 'title offerPrice description images',
      });

    if (!order) return res.status(404).json({ message: "Order not found" });

    res.status(200).json({ order });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// 🧾 GET ALL ORDERS (Admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'name email phone')
      .populate('products.productId', 'title')
      .lean();

    res.status(200).json({
      message: "Orders fetched successfully",
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};


// 🧾 DELETE ORDER (Admin)
exports.deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (!['Cancelled'].includes(order.status)) {
      return res.status(403).json({ message: "Only cancelled orders can be deleted" });
    }

    await Order.findByIdAndDelete(orderId);

    res.status(200).json({ message: "Order deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting order", error: err.message });
  }
};


// 🧾 CANCEL ORDER
exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (!['Pending', 'Processing'].includes(order.status)) {
      return res.status(403).json({ message: `Cannot cancel an order with status "${order.status}"` });
    }

    // Restore stock
    for (const item of order.products) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      const colorVariant = product.colors.find(c => c.color === item.color);
      if (!colorVariant) continue;

      const sizeVariant = colorVariant.sizes.find(s => s.size === item.size);
      if (!sizeVariant) continue;

      sizeVariant.stock += item.quantity;
      product.totalStock += item.quantity;
      product.orderCount = Math.max(0, product.orderCount - item.quantity);

      product.markModified('colors');
      await product.save();
    }

    order.status = 'Cancelled';
    order.cancelReason = reason || null;
    order.cancelledAt = new Date();
    await order.save();

    res.status(200).json({ message: 'Order cancelled successfully and stock updated', order });
  } catch (err) {
    console.error('Cancel Order Error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


// 🧾 REQUEST RETURN
exports.requestReturn = async (req, res) => {
  const { orderId } = req.params;
  const { reason } = req.body;

  try {
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== 'Delivered') {
      return res.status(400).json({ message: "Return allowed only for delivered orders" });
    }

    const oneWeekAfterDelivery = new Date(order.deliveredAt);
    oneWeekAfterDelivery.setDate(oneWeekAfterDelivery.getDate() + 7);

    if (new Date() > oneWeekAfterDelivery) {
      return res.status(400).json({ message: "Return period expired" });
    }

    order.status = "ReturnRequested";
    order.returnReason = reason;
    order.returnRequestedAt = new Date();
    await order.save();

    res.status(200).json({ message: "Return request submitted successfully" });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'ReturnRequested'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = status;
    if (status === 'Delivered') order.deliveredAt = new Date();

    await order.save();

    res.status(200).json({ message: `Order status updated to ${status}`, order });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

