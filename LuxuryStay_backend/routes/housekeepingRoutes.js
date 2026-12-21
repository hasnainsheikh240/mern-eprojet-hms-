const router = require("express").Router();
const { createTask, getTasks, updateTaskStatus } = require("../controllers/housekeepingController");
const { protect, authorize } = require("../middleware/authMiddleware");
router.use(protect);
router.post("/", authorize("admin", "manager", "receptionist"), createTask);
router.get("/", authorize("admin", "manager", "receptionist", "housekeeping"), getTasks);
router.patch("/:id/status", authorize("admin", "manager", "housekeeping"), updateTaskStatus);
module.exports = router;
