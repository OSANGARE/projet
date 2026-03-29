import { Router, type IRouter } from "express";
import healthRouter from "./health";
import serversRouter from "./servers";
import metricsRouter from "./metrics";
import alertsRouter from "./alerts";
import recommendationsRouter from "./recommendations";
import tasksRouter from "./tasks";
import networkRouter from "./network";

const router: IRouter = Router();

router.use(healthRouter);
router.use(serversRouter);
router.use(metricsRouter);
router.use(alertsRouter);
router.use(recommendationsRouter);
router.use(tasksRouter);
router.use(networkRouter);

export default router;
