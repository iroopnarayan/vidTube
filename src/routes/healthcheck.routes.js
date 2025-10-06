import { Router } from "express";

import { healthcheck } from "../controllers/healthcheck.controllers.js";

const router = Router();
// /api/v1/healthCheck/test

router.route("/").get(healthcheck);
// router.route("/test").get(healthcheck)

export default router;
