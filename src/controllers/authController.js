import bcrypt from "bcryptjs";
import { signToken } from "../utils/jwt.js";
import { userService } from "../services/userService.js";

export const register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    const existing = await userService.findByEmail(email);
    if (existing) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const result = await userService.create({ email, passwordHash, name });

    const token = signToken({ id: result.lastID });
    res.status(201).json({
      token,
      user: { id: result.lastID, email, name },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await userService.findByEmail(email);

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = signToken({ id: user.id });
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    next(err);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await userService.findById(req.user.id);
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
