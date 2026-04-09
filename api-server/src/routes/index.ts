import { Router, type IRouter } from "express";
import healthRouter from "./health";
import entriesRouter from "./entries";
import insightsRouter from "./insights";

const router: IRouter = Router();

router.use(healthRouter);
router.use(entriesRouter);
router.use(insightsRouter);

export default router;
