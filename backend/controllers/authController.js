const db = require("../config/db")
const bcrypt = require("bcryptjs")
const generateToken = require("../utils/generateToken")
const { success, error } = require("../utils/response")

async function login(req, res)  {
    try {
        const {email, password} = req.body

        if(!email || !password) {
            return res.json(error("Email and Password are required"))
        }

        const sql = `SELECT *From users WHERE email=?`
        const [users] = await db.execute(sql, [email])
        if(users.length === 0){
            return res.json(error("Invalid email or password"))
        }
        const user = users[0]

        if(user.status != "active"){
            return res.json(error("Your account is inactive."))
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if(!isPasswordValid){
            return res.json(error("Invalid email or password"))
        }

        const token = generateToken(user)

        delete user.password
        return res.json(success(user, token))
    } catch (err) {
        console.log("Login error: ", err)
        return res.json(error("Internal server error"))
    }
}

module.exports = { login }