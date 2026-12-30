const db = require("../config/db")

const getAllCources= async (req, res) =>{
    try{
        const sql = "SELECT * FROM courses"
        const [rows] = await db.execute(sql)
        return res.json(success(rows))
    }catch (err) {
        res.json(error(err.message))
    }
}

// const addCourse = async (req, res) => {
//     try{
//         const {
//             courseName,
//             description = null,
//             startdate = null,
//             endDate = null,
//             totalPlannedHours = null,
//             status = "Planned"
//         } = req.body

//         if(!courseName)
//         {
//             return res.json(error("Course Name Required!!"))
//         }

//         const statuses = ["Planned", "Ongoing", "Completed"]
//         if(!statuses.includes(status)){
//             return res.json(error("Invalid Status"))
//         }
//     }
// }