const db = require("../config/db")

// 1. POST ALL TEACHING LOGS
//   POST logs/add
const addLogs = async (req, res) => {
  try {
    const {
      scheduleId,
      topics_covered,
      actual_start_time,
      actual_end_time,
      hours_completed,
      remarks
    } = req.body;

    const staffId = req.user.user_id;


    if (
      !scheduleId ||
      !topics_covered ||
      !actual_start_time ||
      !actual_end_time ||
      hours_completed === undefined ||
      hours_completed === null
    ) {
      return res.status(400).json({
        status: "error",
        message: "Please provide all required fields."
      });
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

    if (!timePattern.test(actual_start_time) ||
      !timePattern.test(actual_end_time) ||
      actual_end_time <= actual_start_time ||
      !Number.isFinite(Number(hours_completed)) ||
      Number(hours_completed) <= 0
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid time or hours completed."
      });
    }

    const [schedule] = await db.execute(
      'SELECT schedule_id FROM schedules WHERE schedule_id = ? AND staff_id = ?',
      [scheduleId, staffId]
    );

    if (schedule.length == 0) {
      return res.status(403).json({
        status: "error",
        message: "You are not assigned to this schedule."
      })
    }

    //Existing Log
    const [existingLog] = await db.execute('SELECT log_id FROM teaching_logs WHERE schedule_id=? AND staff_id=?', [schedule_id, staff_id])

    if (existingLog.length > 0) {
      return res.status(409).json({
        status: "error",
        message: "Teaching Log already exists ."
      })
    }

    // Insert teaching log
    const [result] = await db.execute(
      `INSERT INTO teaching_logs
            (
                schedule_id,
                staff_id,
                topics_covered,
                actual_start_time,
                actual_end_time,
                hours_completed,
                remarks
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        schedule_id,
        staff_id,
        topics_covered,
        actual_start_time,
        actual_end_time,
        hours_completed,
        remarks || null
      ]
    );

    return res.status(201).json({
      status: "success",
      message: "Teaching log submitted successfully.",
      logId: result.insertId
    });

  } catch (error) {
    console.error("Add Log Error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        status: "error",
        message: "Teaching log already exists."
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Internal server error."
    });
  }
};

// 2. GET MY TEACHING LOGS
// GET /logs/my

const getMyLogs = async (req, res) => {
  try {
    const staffId = req.user.user_id;
    const [logs] = await db.execute(
      `SELECT * FROM teaching_logs WHERE 
       staff_id = ? ORDER BY submitted_at DESC`,
      [req.user.user_id]
    );


    return res.status(200).json({
      status: "success",
      count: logs.length,
      data: logs
    });

  } catch (error) {
    console.error("Get My Logs Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error."
    });
  }
};

// 3. GET ALL TEACHING LOGS
// GET /logs/all

const getAlllogs = async (req, res) => {
  try {
    const [logs] = await db.execute(
      `SELECT
                tl.*,
                u.name AS staff_name,
                s.schedule_date,
                s.topic,
                c.course_name,
                m.module_name
             FROM teaching_logs tl
             JOIN users u ON tl.staff_id = u.user_id
             JOIN schedules s ON tl.schedule_id = s.schedule_id
             JOIN courses c ON s.course_id = c.course_id
             JOIN modules m ON s.module_id = m.module_id
             ORDER BY tl.submitted_at DESC`
    );

    return res.status(200).json({
      status: "success",
      count: logs.length,
      data: logs
    });

  } catch (error) {
    console.error("Get All Logs Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error."
    });
  }
};

// 4. GET TEACHING LOG BY ID
// GET /logs/:logId

const getLogId = async (req, res) => {
  try {
    const { logId } = req.params;

    let query = `
            SELECT
                tl.*,
                u.name AS staff_name,
                s.schedule_date,
                s.topic,
                c.course_name,
                m.module_name
            FROM teaching_logs tl
            JOIN users u ON tl.staff_id = u.user_id
            JOIN schedules s ON tl.schedule_id = s.schedule_id
            JOIN courses c ON s.course_id = c.course_id
            JOIN modules m ON s.module_id = m.module_id
            WHERE tl.log_id = ?
        `;

    const params = [logId];

    // Staff can view only their own logs
    if (req.user.role === "STAFF") {
      query += " AND tl.staff_id = ?";
      params.push(req.user.user_id);
    }

    const [logs] = await db.execute(query, params);

    if (logs.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Teaching log not found."
      });
    }

    return res.status(200).json({
      status: "success",
      data: logs[0]
    });

  } catch (error) {
    console.error("Get Log Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error."
    });
  }
};

// 5. UPDATE TEACHING LOG
// PUT /logs/:logId

const updateLog = async (req, res) => {
  try {
    const { logId } = req.params;

    const {
      topicsCovered,
      actualStartTime,
      actualEndTime,
      hoursCompleted,
      remarks
    } = req.body;

    const staffId = req.user.user_id;

    if (
      !topicsCovered ||
      !actualStartTime ||
      !actualEndTime ||
      hoursCompleted === undefined
    ) {
      return res.status(400).json({
        status: "error",
        message: "Please provide all required fields."
      });
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

    if (
      !timePattern.test(actualStartTime) ||
      !timePattern.test(actualEndTime) ||
      actualEndTime <= actualStartTime ||
      !Number.isFinite(Number(hoursCompleted)) ||
      Number(hoursCompleted) <= 0
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid time or hours completed."
      });
    }

    // Check ownership and log status
    const [logs] = await db.execute(
      `SELECT log_id
             FROM teaching_logs
             WHERE log_id = ?
             AND staff_id = ?
             AND status IN ('PENDING', 'REJECTED')`,
      [logId, staffId]
    );

    if (logs.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Log not found or cannot be updated."
      });
    }

    await db.execute(
      `UPDATE teaching_logs
             SET
                topics_covered = ?,
                actual_start_time = ?,
                actual_end_time = ?,
                hours_completed = ?,
                remarks = ?,
                status = 'PENDING',
                reviewed_by = NULL,
                rejection_reason = NULL,
                reviewed_at = NULL
             WHERE log_id = ? AND staff_id = ?`,
      [
        topicsCovered,
        actualStartTime,
        actualEndTime,
        hoursCompleted,
        remarks || null,
        logId,
        staffId
      ]
    );

    return res.status(200).json({
      status: "success",
      message: "Teaching log updated and set to pending."
    });

  } catch (error) {
    console.error("Update Log Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error."
    });
  }
};

// 6. DELETE TEACHING LOG
// DELETE /logs/:logId

const deleteLog = async (req, res) => {
  try {
    const { logId } = req.params;
    const staffId = req.user.user_id;

    const [result] = await db.execute(
      `DELETE FROM teaching_logs
             WHERE log_id = ?
             AND staff_id = ?
             AND status IN ('PENDING', 'REJECTED')`,
      [logId, staffId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Log not found or cannot be deleted."
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Teaching log deleted successfully."
    });

  } catch (error) {
    console.error("Delete Log Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error."
    });
  }
};

// 7. REVIEW TEACHING LOG
// PUT /logs/:logId/review

const reviewLog = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const { logId } = req.params;
    const { status, rejectionReason } = req.body;

    const adminId = req.user.user_id;
    const reviewStatus = status?.toUpperCase();

    if (!["APPROVED", "REJECTED"].includes(reviewStatus)) {
      return res.status(400).json({
        status: "error",
        message: "Status must be approved or rejected."
      });
    }

    if (
      reviewStatus === "REJECTED" &&
      !rejectionReason?.trim()
    ) {
      return res.status(400).json({
        status: "error",
        message: "Rejection reason is required."
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    // Find pending log
    const [logs] = await connection.execute(
      `SELECT log_id, schedule_id
             FROM teaching_logs
             WHERE log_id = ? AND status = 'PENDING'
             FOR UPDATE`,
      [logId]
    );

    if (logs.length === 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Pending teaching log not found."
      });
    }

    const scheduleId = logs[0].schedule_id;

    // Update review status
    await connection.execute(
      `UPDATE teaching_logs
             SET
                status = ?,
                reviewed_by = ?,
                rejection_reason = ?,
                reviewed_at = CURRENT_TIMESTAMP
             WHERE log_id = ?`,
      [
        reviewStatus,
        adminId,
        reviewStatus === "REJECTED"
          ? rejectionReason.trim()
          : null,
        logId
      ]
    );

    // Complete schedule after approval
    if (reviewStatus === "APPROVED") {
      await connection.execute(
        `UPDATE schedules
                 SET status = 'COMPLETED'
                 WHERE schedule_id = ?`,
        [scheduleId]
      );
    }

    await connection.commit();
    transactionStarted = false;

    return res.status(200).json({
      status: "success",
      message: `Teaching log ${reviewStatus.toLowerCase()} successfully.`
    });

  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }

    console.error("Review Log Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  addLogs,
  getMyLogs,
  getAlllogs,
  getLogId,
  updateLog,
  deleteLog,
  reviewLog
};

