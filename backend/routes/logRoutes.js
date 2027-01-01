const express = require('express')
const router = express.Router()

const {
  addLogs,
  getMyLogs,
  getAlllogs,
  getLogId,
  updateLog,
  deleteLog,
  reviewLog

} = require("../controllers/logControllers.js")

const authenticate = require("../middleware/authenticate.js");
const authorize = require("../middleware/authorize.js");

//Add Logs
router.post("/add", authenticate, authorize("STAFF"), addLogs)

//Get My Logs
router.get("/my", authenticate, authorize("STAFF"), getMyLogs)

//Get All Logs
router.get("/all", authenticate, authorize("ADMIN"), getAlllogs)

//get Log Id
router.get("/:logId", authenticate, authorize("STAFF", "ADMIN"), getLogId)

//Update Log
router.put("/:logId", authenticate, authorize("STAFF"), updateLog)

//review Log
router.put("/:logId/review", authenticate, authorize("ADMIN"), reviewLog)

//delete Log
router.delete("/:logId", authenticate, authorize("STAFF"), deleteLog)


module.exports = router;