import express from "express";

import {
  createLead,
  getLeads,
  deleteLead,
} from "../controllers/leadController";

import { protect } from "../middleware/authMiddleware";

import { authorizeRoles } from "../middleware/roleMiddleware";

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createLead
);

router.get(
  "/",
  protect,
  getLeads
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteLead
);

export default router;