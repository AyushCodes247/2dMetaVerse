import express, { type Express } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import router from "@routes/index.route.js";

const app: Express = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    methods: ["POST", "GET", "DELETE", "PUT"],
    origin: "*", // for development
  }),
);

app.use("/api/v1", router);

export default app;
