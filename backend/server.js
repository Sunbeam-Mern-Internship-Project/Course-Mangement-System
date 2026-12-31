const express = require("express")
require("dotenv").config()
const {success, error} = require("./utils/response")

// Module routes
const moduleRoutes = require('./routes/moduleRoutes');
app.use('/module', moduleRoutes);


const app = express()
app.use(express.json())

app.use((err, req, res, next) => {
    console.log("Error : ", err)
    res.json(error(err.message))
})

app.listen(process.env.PORT, (err) => {
    console.log(`Server Started at Port : ${process.env.PORT}`)
})