import express from "express";
import { Index, Create, Show, UserUpdate, Delete } from "./controller.js";

const router = express.Router();

router.get("/", Index);
router.post("/", Create);
router.get("/:id", Show);
router.put("/:id", UserUpdate);
router.delete("/:id", Delete);

export default router;