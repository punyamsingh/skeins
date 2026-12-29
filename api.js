import express from "express";
import { rateLimit } from "express-rate-limit";
import { analyze } from "./inspect.js";
export const api = express();
api.post(
  "/api/inspect",
  rateLimit({ limit: 30, windowMs: 60000 }),
  express.json({ limit: "8kb" }),
  async (req, res) => {
    if (!req.is("application/json")) return res.sendStatus(415);
    try {
      res.set("Cache-Control", "no-store").json(await analyze(req.body));
    } catch {
      res.sendStatus(422);
    }
  },
);
