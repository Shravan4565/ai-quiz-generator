process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

import express from "express"
import dotenv from "dotenv";
import v1Router from "./routes"
import cors from "cors";


dotenv.config();
const app = express()
app.use(cors());
app.use(express.json())

const router = express.Router();

app.use('/api/v1', v1Router)

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));