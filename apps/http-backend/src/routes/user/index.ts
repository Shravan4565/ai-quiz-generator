import { Router } from "express";

const router: Router = Router()

router.get('/ping', async (req, res) => {
        res.json({
                "ping": process.env.PORT || 8080
        })
})


export default router
