const jwt = require("jsonwebtoken");
const User = require("./UserModel");
const NodeCache = require("node-cache");
const bcrypt = require("bcrypt");
const sendEmail = require("../../../config/mailService");

const cache = new NodeCache({ stdTTL: 300 }); // OTP valid for 5 minutes

// 🔹 REGISTER - Send OTP
exports.register = async (req, res, next) => {
  try {
    const { name, phone, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already registered" });
    }

    // Generate OTP (6 digits)
    const otp = Math.floor(100000 + Math.random() * 900000);

    // Hash the password before caching
    const hashedPassword = await bcrypt.hash(password, 10);

    // Cache temporary user data + OTP (store hashed password)
    cache.set(email, { name, phone, email, password: hashedPassword, otp });

    // Email body
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Email Verification</h2>
        <p>Dear ${name},</p>
        <p>Your OTP for registration is:</p>
        <h2 style="color: #2d6cdf;">${otp}</h2>
        <p>This OTP will expire in <strong>5 minutes</strong>.</p>
      </div>
    `;

    // ✅ Send OTP email
    await sendEmail(email, "Email Verification OTP", html);

    return res.status(200).json({ message: "OTP sent successfully to your email" });
  } catch (err) {
    console.error(err);
    next(err);
  }
};

// 🔹 VERIFY OTP
exports.verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    // Get OTP from cache
    const cachedData = cache.get(email);
    if (!cachedData) {
      return res.status(400).json({ message: "OTP expired or not found" });
    }

    // Compare OTP
    if (parseInt(otp) !== cachedData.otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Create user if not exists
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: cachedData.name,
        email: cachedData.email,
        phone: cachedData.phone,
        password: cachedData.password, // hashed password
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Delete used OTP
    cache.del(email);

    return res.status(201).json({
      message: "User verified successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    next(err);
  }
};

// 🔹 LOGIN 
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Compare hashed passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Send response
    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    next(err);
  }
};
``
