const express  = require("express");
const router = express.Router();
const db = require("./db");
const { authenticate, authorize } = require("");
require("dotenv").config();


const {
    addModule,
    getModulesByCourse,
    getModuleById,
    updateModule,
    deleteModule
} = require ('../controllers/moduleController');



// add module
router.post('/add' , authenticate , authorize('ADMIN') , addModule);



// get course by course_id
router.get('/course/:course_Id' , authenticate , authorize('ADMIN' , 'STAFF') , getModulesByCourse);



// get course by module_id
router.get('/:module_id' , authenticate , authorize('ADMIN' , 'STAFF') , getModuleById);



// update module by module_id
router.put('/:module_id' , authenticate , authorize('ADMIN' , 'STAFF') , updateModule);



// delete module by module_id
router.delete('/:module_id' , authenticate , authorize('ADMIN') , deleteModule)

module.exports = router;