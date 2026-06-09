import express from "express";
import { escrowRoutes } from "./routes/escrowRoutes.js";

const app = express();

app.use(express.json());
app.use("/api", escrowRoutes);

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  console.log(`Escrow API is running on port ${port}`);
});
