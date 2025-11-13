const product =require('./ProductModel');

exports.addProduct = async (req,res) => {
    try {
        const images = req.files?.map(file=>file.filename) || [];
        console.log(req.body);
        
        if (!req.body.product_code){
            return res.status(404).json({error:"product code is required"})
        }
         
        const existingproduct = await product.findOne({product_code:req.body.product_code});
        if (existingproduct){
            return res.status(404).json({error:"A product with same product already exists"})
        }

        let colors = [];
    try {
      colors = typeof req.body.colors === "string" ? JSON.parse(req.body.colors) : (req.body.colors || []);
    } catch (err) {
      return res.status(400).json({ error: "Invalid colors format", details: err.message });
    }
    
    const validatedColors = colors.map(color => ({
      color: color.color || "",
      sizes: (color.sizes || []).map(size => ({
        size: size.size || "",
        stock: parseInt(size.stock || 0, 10)
      }))
    }));

    const totalStock = validatedColors.reduce(
      (sum, color) => sum + color.sizes.reduce((subSum, size) => subSum + size.stock, 0),
      0
    );

    const newProduct = new product({
        ...req.body,
        images,
        colors: validatedColors,
        totalStock,
    });

    const saved = await newProduct.save();
    res.status(201).json({message:"product added successfully",product:saved});
} catch (error) {
    console.error.apply("add Product Error:",error);
    res.status(400).json({error:"Product creation failed",details:error.message});
}
};

exports.getAllProducts = async (req, res) => {
  try {
    const { available, minPrice, maxPrice, sortBy, search } = req.query;

    const filterConditions = [];
    const baseFilter = {};

    // 🔍 Search by title, description, manufacturerName, or manufacturerBrand
    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search, "i");
      filterConditions.push({
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { manufacturerName: searchRegex },
          { manufacturersBrand: searchRegex },
        ],
      });
    }

    // ✅ Filter by stock availability
    if (available === "true") {
      baseFilter.totalstock = { $gt: 0 };
    } else if (available === "false") {
      baseFilter.totalstock = { $lte: 0 };
    }

    // ✅ Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      const min = minPrice !== undefined ? Number(minPrice) : 0;
      const max = maxPrice !== undefined ? Number(maxPrice) : Infinity;

      filterConditions.push({
        $or: [
          { offerprice: { $ne: null, $gte: min, $lte: max } },
          {
            $and: [
              { $or: [{ offerprice: null }, { offerprice: { $exists: false } }] },
              { actualprice: { $gte: min, $lte: max } },
            ],
          },
        ],
      });
    }

    // Merge base filters
    if (Object.keys(baseFilter).length > 0) filterConditions.push(baseFilter);

    const finalFilter = filterConditions.length > 0 ? { $and: filterConditions } : {};

    // ✅ Sorting
    let sortOption = {};
    switch (sortBy) {
      case "priceLowToHigh":
        sortOption.offerprice = 1;
        sortOption.actualprice = 1;
        break;
      case "priceHighToLow":
        sortOption.offerprice = -1;
        sortOption.actualprice = -1;
        break;
      case "availability":
        sortOption.totalstock = -1;
        break;
      case "newest":
        sortOption.createdAt = -1;
        break;
      default:
        sortOption.createdAt = -1;
        break;
    }

    // ✅ Fetch products
    const products = await product.find(finalFilter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("getAllProducts Error:", error);
    res.status(400).json({ error: error.message });
  }
};





// to get products by id
exports.getProductsById = async (req, res) => {
  try {
    const Product = await product.findById(req.params.id)


    if (!product) return res.status(404).json({ message: "Product not found" });

    res.status(200).json(Product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.search = async (req, res) => {
  try {
    const { search } = req.query;

    if (!search || search.trim() === "") {
      return res.status(400).json({ message: "Search query is required" });
    }

    const searchRegex = new RegExp(search.trim(), "i");

    // Search Products
    const products = await Products.find({
      $or: [
        { title: searchRegex },
        { description: searchRegex },
      ],
    });

    res.status(200).json(products);
  } catch (err) {
    console.error("Error fetching search results:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// update products
exports.updateProduct = async (req, res) => {
  try {
    //  Find product using model name (capitalized)
    const existingProduct = await product.findById(req.params.id);
    if (!existingProduct)
      return res.status(404).json({ message: "Product not found" });

    const existingImages = existingProduct.images || [];
    const newImages = req.files?.map((file) => file.filename) || [];

    if (existingImages.length + newImages.length > 5) {
      return res
        .status(400)
        .json({ message: "Cannot have more than 5 images for a product" });
    }

    const updatedData = {
      ...req.body,
      images: [...existingImages, ...newImages],
    };

    //  Parse colors safely
    if (req.body.colors) {
      let parsedColors;
      try {
        parsedColors =
          typeof req.body.colors === "string"
            ? JSON.parse(req.body.colors)
            : req.body.colors;
      } catch (err) {
        return res.status(400).json({ message: "Invalid colors format" });
      }

      if (Array.isArray(parsedColors)) {
        const updatedColors = parsedColors.map((color) => ({
          color: color.color,
          sizes: (color.sizes || []).map((size) => ({
            size: size.size,
            stock: parseInt(size.stock || 0, 10),
          })),
        }));

        const totalStock = updatedColors.reduce(
          (sum, color) =>
            sum +
            color.sizes.reduce((subSum, size) => subSum + size.stock, 0),
          0
        );

        updatedData.colors = updatedColors;
        updatedData.totalstock = totalStock; // ✅ match your schema’s field name
      }
    }

    // Update product
    const updatedProduct = await product.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const Product = await product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    await product.findByIdAndDelete(id);
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete Product Error:", error);
    res.status(400).json({ error: error.message });
  }
};

