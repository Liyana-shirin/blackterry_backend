const product = require('../Product/ProductModel');
const Cart = require('./CartModel');


exports.addToCart = async (req ,res) => {
    try {
    const { userId}  = req.user;
        const { productId ,quantity,color,size} =req.body;

        if (!userId || !productId || !quantity || !color ||!size) 
            return res.status(400).json({message:"Misssing requiring feilds"});

        const Product = await product.findById(productId);
        if(!product){
            return res.status(404).json({message:"product not found"});    
        }

        const finalPrice = Product.offerprice > 0 ? Product.offerprice : Product.actualprice;

        let cart = await Cart.findOne({userId});

       if (!cart) {
  cart = new Cart({ userId, items: [] });
}


        const existingItem = cart.items.find(
            (item) => 
            item.productId.toString() === productId &&
            item.color ===color &&
            item.size === size

        );

        if (existingItem) {
            existingItem.quantity += quantity;
        }else {
            cart.items.push({
                productId,
                quantity,
                price:finalPrice,
                color,
                size,
                features: product.features, 
            });
        }
        await cart.save();
res.status(200).json({ message: "Product added to cart", cart });

    }catch(error) {
        res.status(500).json({error:error.message});
    }
};

//getcart by user id with productdetails

exports.getCartByUserId = async (req,res) => {
    try{
    const { userId}  = req.user;

        const cart =await Cart.findOne({ userId}).populate({
            path:'items.productId',
        });
        if (!cart){
            return res.status(404).json({message:"cart not found"});
        }

        cart.items = cart.items.filter(item => item.productId !==null);

        const enrichedCart = cart.items.map((item) => {
            return {
                ...item.toObject(),
                featuers:item.productId?.features || {},
            };
        });
          await cart.save();
         res.status(200).json({
      ...cart.toObject(),
      items: enrichedCart,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
         const { productId, color, size } = req.body;
    const { userId}  = req.user;

    if (!userId || !productId || !color || !size) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const filteredItems = cart.items.filter(
      (item) =>
        item.productId.toString() !== productId ||
        item.color !== color ||
        item.size !== size
    );

    // Check if the item was removed
    if (filteredItems.length === cart.items.length) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    cart.items = filteredItems;

    // Debugging: Log cart items after removal
    console.log("Cart Items After Removal:", JSON.stringify(cart.items, null, 2));

    // Save the updated cart
    await cart.save();

    res.status(200).json({ message: "Product removed from cart", cart });
  } catch (error) {
    console.error("Error removing item from cart:", error.message);
    res.status(500).json({ error: error.message });
  }
};


exports.updateCartItemQuantity = async (req, res) => {
  try {
    const { userId}  = req.user;
    const {productId, quantity, color, size } = req.body;

    // Validate request body
    if (!userId || !productId || !quantity || !color || !size) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    console.log("Cart Items:", JSON.stringify(cart.items, null, 2));
    console.log("Request Data:", { productId, color, size, quantity });

    const item = cart.items.find(
      (item) =>
        item.productId.toString() === productId &&
        item.color === color &&
        item.size === size
    );

    if (!item) {
      return res.status(400).json({ message: "Product not found in cart" });
    }

    // Update quantity or remove item if quantity is 0 or less
    if (quantity <= 0) {
      cart.items = cart.items.filter(
        (item) =>
          item.productId.toString() !== productId ||
          item.color !== color ||
          item.size !== size
      );
    } else {
      item.quantity = quantity;
    }

    await cart.save();

    res.status(200).json({ message: "Cart updated successfully", cart });
  } catch (error) {
    console.error("Error updating cart:", error.message);
    res.status(500).json({ error: error.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const { userId}  = req.user;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const cart = await Cart.findOneAndDelete({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    res.status(200).json({ message: "Cart cleared successfully" });
  } catch (error) {
    console.error("Error clearing cart:", error.message);
    res.status(500).json({ error: error.message });
  } 
};