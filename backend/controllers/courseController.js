const db = require("../config/db")
const {success, error} = require("../utils/response")

const getAllCourses= async (req, res) =>{
    try{
        const sql = "SELECT * FROM courses"
        const [rows] = await db.execute(sql)
        return res.json(success(rows))
    }catch (err) {
        return res.json(error(err.message))
    }
}

const addCourse = async (req, res) => {
    try{
        const {
            courseName,
            description = null,
            startDate = null,
            endDate = null,
            totalPlannedHours = null,
            status = "Planned"
        } = req.body

        if(!courseName)
        {
            return res.json(error("Course Name Required!!"))
        }

        const statuses = ["Planned", "Ongoing", "Completed"]
        if(!statuses.includes(status)){
            return res.json(error("Invalid Status"))
        }

        const sql = "INSERT INTO courses(course_name, description, start_date,end_date, total_planned_hours, status) VALUES (?,?,?,?,?,?)"
        const [rows] = await db.execute(sql, [courseName, description, startDate, endDate, totalPlannedHours, status])

        return res.json("Course Created Successfully")
    }catch (err) {
        res.json(error("Error : ", err.message))
    }
}

const getCourseById = async (req, res) => {
    try{
        const {courseId} = req.params

        const sql = "SELECT * FROM courses WHERE course_id = ?"
        const [rows] = await db.execute(sql, [courseId])
        
        if(rows.length === 0) {
            return res.json(error("No Course Found"))
        }

        return res.json(success(rows[0]))
    }catch (err) {
        console.log(err)
        return res.json(error(err.message))
    }
}

const updateByCourseId = async (req, res) => {
    try {
        const { courseId } = req.params

        const {
            courseName,
            description,
            startDate,
            endDate,
            totalPlannedHours,
            status
        } = req.body

        if (!courseName) {
            return res.json(error("Course Name Required!!"))
        }

        const statuses = ["Planned", "Ongoing", "Completed"]

        if (status !== undefined && !statuses.includes(status)) {
            return res.json(error("Invalid Status"))
        }

        const [existing] = await db.execute(
            "SELECT * FROM courses WHERE course_id = ?",
            [courseId]
        )

        if (existing.length === 0) {
            return res.json(error("Course Not Found"))
        }

        const updateDescription = description !== undefined
            ? description : existing[0].description

        const updateStartDate = startDate !== undefined
            ? startDate : existing[0].start_date

        const updateEndDate = endDate !== undefined
            ? endDate : existing[0].end_date

        const updateHours = totalPlannedHours !== undefined
            ? totalPlannedHours : existing[0].total_planned_hours

        const updateStatus = status !== undefined
            ? status : existing[0].status

        const sql = `
            UPDATE courses
            SET course_name = ?,
                description = ?,
                start_date = ?,
                end_date = ?,
                total_planned_hours = ?,
                status = ?
            WHERE course_id = ?
        `

        const [result] = await db.execute(sql, [
            courseName,
            updateDescription,
            updateStartDate,
            updateEndDate,
            updateHours,
            updateStatus,
            courseId
        ])

        return res.json(success({
            message: "Course Updated Successfully",
            affectedRows: result.affectedRows
        }))

    } catch (err) {
        console.log("Error:", err.message)
        return res.json(error(err.message))
    }
}

const deleteById = async (req, res) => {
    try{
        const { courseId } = req.params
        const sql = "SELECT course_id FROM courses WHERE course_id = ?"
        const [existing] = await db.execute(sql, [courseId])
        if(existing.length === 0) {
            return res.json(error("Course Not Found"))
        }

        const [modules] = await db.execute(
            'SELECT COUNT(*) AS count FROM modules WHERE course_id = ?',
            [courseId]
        );
        if (modules[0].count > 0) {
            return res.json(error('Cannot delete course while dependent modules exist'))
        }
        await db.execute('DELETE FROM courses WHERE course_id = ?', [courseId]);

        return res.json(success('Course deleted successfully'))
    } catch (err) {
        console.log("Error : ", err)
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.json(error('Cannot delete course while dependent schedules or modules exist'))
        }
        return res.json(error(err.message))
    }
}


module.exports = {getAllCourses, addCourse, getCourseById, updateByCourseId, deleteById}