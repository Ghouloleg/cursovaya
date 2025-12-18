import { verifyToken } from "../utils/jwt.js";

export const protect = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: token missing" });
  }
  const token = auth.split(" ")[1];
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: "Unauthorized: token invalid/expired" });
  }
  req.user = payload; 
  next();
};
