import express, { Router } from "express"
import v1Router from "./routes"

const app = express()
app.use(express.json())

const router: Router = Router()

app.use('/api/v1', v1Router)

app.listen(process.env.PORT || 8000, () => {
        console.log(`Running on port ${process.env.PORT || 8000}`)
})
