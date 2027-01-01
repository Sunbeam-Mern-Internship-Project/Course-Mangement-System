const express = require("express")
const router = express.Router()

const {
    getAllStaff,
    addStaff,
    getStaffById,
    updateStaffById,
    deactivateStaff,
    activateStaff
} = require("../controllers/staffController")

router.post("/add", authenticate, authorize("ADMIN"), addStaff)
router.get("/all", authenticate, authorize("ADMIN"), getAllStaff)
router.get("/:staffId", authenticate, authorize("ADMIN", "STAFF"), getStaffById)
router.put("/update/:staffId", authenticate, authorize("ADMIN"), updateStaffById)
router.delete("/deactivate/:staffId", authenticate, authorize("ADMIN"), deactivateStaff)
router.put("/activate/:staffId", authenticate, authorize("ADMIN"), activateStaff)

module.exports = router