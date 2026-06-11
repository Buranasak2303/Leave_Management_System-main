import { Router } from "express";
import leaveRouter from './leave_system/leave.route.js'

const router = Router();

router.use("/", leaveRouter);
router.use("/login", leaveRouter);
router.use("/leave-type", leaveRouter);
export default router