const db = require("../config/db")
const {success, error} = require("../utils/response")

const getAllStaff = async (req, res) => {
    try{
        const sql = "SELECT user_id, name, email, phone, designation, role, status FROM users WHERE role = 'STAFF'"
        const [rows] = await db.execute(sql)

        return res.json(success(rows))
    }catch (err) {
        console.log(err.message)
        return res.json(error(err.message))
    }

}

const addStaff = async (req, res) => {
    try{
        const {
            name,
            email,
            password,
            phone = null,
            designation = null
        } = req.body

        if(!name || !email || !password) {
            return res.json(error("Name, Email, Password are required"))
        }

        const sql = "INSERT INTO users (name, email, password, phone, designation, role, status) VALUES(?, ?, ?, ?, ?, 'STAFF', 'Active')"
        const [rows] = await db.execute(sql, [name, email, password, phone, designation])

        return res.json(success(rows.affectedRows))

    }catch (err)
    {
        console.log(err.message)
         if (err.code === 'ER_DUP_ENTRY'){
             return res.json(error("Email ALready Exists"))
         }
         return res.json(error(err.message))
    }
}

const getStaffById = async (req, res) => {
    try{
        const {staffId} = req.params
        const sql = "SELECT  user_id, name, email, phone, designation, role, status FROM users WHERE user_id AND role = 'STAFF'"
        const [rows] = await db.execute(sql, [staffId])
        if(rows.length === 0) {
            return res.json(error("Staff Member Not Found!"))
        }

        return res.json(success(rows[0]))
    }catch (err) {
        console.log("Error : " + err.message)
        return res.json(error(err.message))
    }
}

const updateStaffById = async (req, res) => {
    try{
        const {staffId} = req.params
        const {name, email, phone, designation} = req.body

        if(!name || !email){
            return res.json(error("Name and Email are Required"))
        }

        const [existing] = await db.execute("SELECT * FROM users WHERE user_id = ? AND role = 'STAFF'", [staffId])
        if(existing.length === 0) {
            return res.json(error("Staff Member Not Found"))
        }

         const updatePhone = phone !== undefined
            ? phone : existing[0].phone

        const updatedesignation = designation !== undefined
            ? designation : existing[0].designation

        const sql = "UPDATE users SET name = ?, email = ?, phone = ?, designation = ? WHERE user_id = ? AND role = 'STAFF'"
        const [rows] = await db.execute(sql, [name, email, updatePhone, updatedesignation, staffId])
        if(rows.affectedRows === 0)
        {
            return res.json(error("Update failed"))
        }

        return res.json(success(rows.affectedRows))

    }catch (err) {
        console.log("Error : ", err)
        if(err.code === 'ER_DUP_ENTRY') {
            return res.json(error("Email Already Exists"))
        }

        return res.json(error(err.message))
    }
}

const deactivateStaff = async (req, res) => {
    try{
        const {staffId} = req.params

        const [rows] = await db.execute(
            "UPDATE users SET status = 'Inactive' WHERE role = 'STAFF' AND user_id = ?",
            [staffId])

        if(rows.affectedRows === 0) {
            return res.json(error("Staff Member not Found"))
        }

        return res.json(success(rows.affectedRows))
    }catch(err) {
        console.log("Error : ", err.message)
        return res.json(error(err.message))
    }
}

const activateStaff = async (req, res) => {
    try{
        const {staffId} = req.params

        const [rows] = await db.execute(
            "UPDATE users SET status = 'Active' WHERE user_id = ? AND role = 'STAFF'", [staffId]
        )

        if(rows.affectedRows === 0) {
            return res.json(error("Staff member not Found"))
        }

        return res.json(success(rows.affectedRows))
    }catch(err) {
        console.log("Error : " + err)
        return res.json(error(err.message))
    }
}

module.exports = {addStaff, getAllStaff, getStaffById, updateStaffById, deactivateStaff, activateStaff}