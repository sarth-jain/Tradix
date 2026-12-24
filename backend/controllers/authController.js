const passport = require("passport");
const { UsersModel } = require("../model/UsersModel");
const { signAuthToken } = require("../middleware/auth");
const { ensureWalletInitialized, formatWallet } = require("../services/walletService");

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    pan: user.pan,
  };
}

async function register(req, res, next) {
  const { name, email, phone, pan, password } = req.body;

  if (!name || !email || !phone || !pan || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }

  if (String(password).length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  try {
    const newUser = new UsersModel({ name, email, phone, pan });
    const registeredUser = await UsersModel.register(newUser, password);
    const wallet = await ensureWalletInitialized(registeredUser._id);
    const token = signAuthToken(registeredUser);

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user: sanitizeUser(registeredUser),
      wallet: formatWallet(wallet),
    });
  } catch (err) {
    if (err.name === "UserExistsError" || err.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    return next(err);
  }
}

function login(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  passport.authenticate("local", { session: false }, async (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.status(401).json({ message: info?.message || "Invalid email or password." });
    }

    try {
      const wallet = await ensureWalletInitialized(user._id);
      const token = signAuthToken(user);

      return res.status(200).json({
        message: "Login successful.",
        token,
        user: sanitizeUser(user),
        wallet: formatWallet(wallet),
      });
    } catch (walletErr) {
      return next(walletErr);
    }
  })(req, res, next);
}

async function getMe(req, res, next) {
  try {
    const user = await UsersModel.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    const wallet = await ensureWalletInitialized(user._id);
    return res.status(200).json({
      user: sanitizeUser(user),
      wallet: formatWallet(wallet),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  getMe,
};
