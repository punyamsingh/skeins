import express from "express";
import { api } from "./api.js";
api.use(express.static("dist"));
api.listen(Number(process.env.PORT || 3000));
