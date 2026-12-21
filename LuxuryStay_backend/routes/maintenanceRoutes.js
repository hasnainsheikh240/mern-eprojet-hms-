const router = require("express").Router();
const { createMaintenance, getMaintenance, assignMaintenance, completeMaintenance } = require("../controllers/maintenanceController");
const { protect, authorize } = require("../middleware/authMiddleware");
router.use(protect);
router.post("/", authorize("admin", "manager", "receptionist"), createMaintenance);
router.get("/", authorize("admin", "manager", "receptionist"), getMaintenance);
router.patch("/:id/assign", authorize("admin", "manager"), assignMaintenance);
router.patch("/:id/complete", authorize("admin", "manager"), completeMaintenance);
module.exports = router;
