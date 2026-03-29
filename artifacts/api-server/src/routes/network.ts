import { Router, type IRouter } from "express";
import { db, networkDevicesTable } from "@workspace/db";
import { ListNetworkDevicesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/network", async (req, res) => {
  const devices = await db.select().from(networkDevicesTable);
  const data = ListNetworkDevicesResponse.parse(devices);
  res.json(data);
});

export default router;
