const Wishlist = require('./wishlistModel');
const Product = require('../Product/ProductModel');

exports.addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // ✅ Extract logged-in user's ID from the JWT middleware
    const userId = req.user.userId;
    

    // ✅ Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // ✅ Find existing wishlist for the logged-in user
    let wishlist = await Wishlist.findOne({ userId });

    // ✅ If not found, create a new wishlist document for the user
    if (!wishlist) {
      wishlist = new Wishlist({ userId, items: [] });
    }

    // ✅ Check if product already in wishlist
    const itemIndex = wishlist.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    let isInWishlist = false;

    if (itemIndex > -1) {
      // Remove product if already in wishlist
      wishlist.items.splice(itemIndex, 1);
    } else {
      // Add new product
      wishlist.items.push({ productId });
      isInWishlist = true;
    }

    await wishlist.save();

    res.status(200).json({
      message: isInWishlist
        ? "Product added to wishlist"
        : "Product removed from wishlist",
      isInWishlist,
      wishlist,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Get wishlist by userId
exports.getWishlistByUserId = async (req, res) => {
  try {
    const userId  = req.user.userId;

    const wishlist = await Wishlist.findOne({ userId }).populate({
      path: 'items.productId',
      select: 'name price image', // optional: select fields
    });

    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    res.status(200).json(wishlist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Remove specific product from wishlist
exports.removeFromWishlist = async (req, res) => {
  try {
    const userId= req.user.userId
    const { productId } = req.body;

    const wishlist = await Wishlist.findOne({ userId });
    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    const updatedItems = wishlist.items.filter(
      (item) => item.productId.toString() !== productId
    );

    if (updatedItems.length === wishlist.items.length) {
      return res.status(404).json({ message: "Product not found in wishlist" });
    }

    wishlist.items = updatedItems;
    await wishlist.save();

    res.status(200).json({ message: "Product removed", wishlist });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Clear entire wishlist
exports.clearWishlist = async (req, res) => {
  try {
    const { userId}  = req.user;

    const wishlist = await Wishlist.findOne({ userId });
    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    wishlist.items = [];
    await wishlist.save();

    res.status(200).json({
      message: "Wishlist cleared successfully",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
