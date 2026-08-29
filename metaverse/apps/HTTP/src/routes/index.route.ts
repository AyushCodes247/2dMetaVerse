import { Router } from "express";
import { type Request , type Response } from "express";

const router = Router();

router.get("/http-working", async (req : Request, res : Response) => {
    return res.status(200).json({
        success : true,
        message : "HTTP SERVER IS RUNNING JUST FINE."
    })
});

export default router;