import express from "express";
import {
  signup,
  login,
  deactivateAccount,
  deleteAccount,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
    },
  });
});

router.patch("/deactivate", protect, deactivateAccount);
router.delete("/delete-account", protect, deleteAccount);

export default router;
