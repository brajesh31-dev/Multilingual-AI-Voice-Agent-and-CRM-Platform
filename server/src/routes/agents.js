import {Router} from "express";
// Historical database-backed CRM route implementation remains in Git history.
// The reviewed offline and role-protected fixture routers replace it.
const router=Router();
router.use((_req,res)=>res.status(503).json({error:"legacy_routes_disabled"}));
export default router;
