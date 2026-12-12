import {Router} from "express";
// Historical live handler remains in Git history. Only the separately authenticated fixture router is supported.
const router=Router();
router.use((_req,res)=>res.status(503).json({error:"live_webhook_disabled"}));
export default router;
