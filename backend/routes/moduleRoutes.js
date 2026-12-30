const express  = require("express");

const db = require("./db");
const { authenticate, authorize } = require("../../../SunbeamInternship/Sunbeam-Internship/Day11/auth");

const router = express.Router();
require("dotenv").config();

// add module
router.post('/add' , authenticate , authorize('ADMIN') , async(res,rep) => {
    try{

        const{course_id , module_name , description , planned_hours , status} = req.body;

        if (!course_id || !module_name || !description || !planned_hours || !status) {
            return res.status(400).json({ message: 'all fields are required' });
        }

        const sql = "INSERT INTO modules values(?,?,?,?,?)";

        const [result] = await db.execute(sql , [course_id , module_name , description , planned_hours , status]);


        res.status(201).json({
            message : "Successfully created module",
            moduleId : result.module_id
        })

    }catch(error){
        res.status(500).json({message : error.message});
    }
});

// get course by course_id
router.get('/course/:course_Id' , authenticate , authorize('ADMIN' , 'STAFF') , async(req,res) => {
    try{
    const {course_Id} = req.params;
    const sql = "select * from modules where course_id = ?";
    const [rows] = await db.execute(sql , [course_id]);


    res.status(201).json({
        message : "Module fetched successfully",
        data : rows[0]
    })
    }catch(error){
        res.status(500).json({message: error.message});
    }
})

// get course by module_id
router.get('/:module_id' , authenticate , authorize('ADMIN') , async(req,res) => {
    try{
        const {module_id} = req.params;

        const sql = "select * from modules where module_id = ?";
        const [rows] = await db.execute(sql , [module_id]);

        if(rows.length == 0){
            return res.status(500).json({message : "Module not found"});
        }

        res.status(200).json({
            message : "module fetched successfully",
            data : rows[0]
        });

    }catch(error){
        res.status(500).json({message : error.message});
    }
})

// update module by module_id
router.put('/:module_id' , authenticate , authorize('ADMIN' , 'STAFF') , async(req,res) => {
    try{

        const {module_id} = req.params;
        const {module_name , description , planned_hours , status} = req.body;

        // if any value is empty it will return error
        if (!module_name || !description || !planned_hours || !status) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        const sql = "Update modules set module_name , description , planned_Hours, status where module_id = ? ";

        const [rows] = await db.execute(sql , [module_name , description , planned_hours , status]); 

        res.status(200).json({
            message: 'Module updated successfully'
        });

    }catch(error){
        res.status(500).json({
            message : error.message
        })
    }
})

// delete module by module_id
router.delete('/:module_id' , authenticate , authorize('ADMIN') , async(req,res) => {
    try{

        const {module_id} = req.params;
        const [row] = await db.execute(
            'SELECT * FROM modules WHERE module_id = ?',
            [module_id]
        );

        if (row.length === 0) {
            return res.status(404).json({ message: 'Module not found' });
        }

        const sql = "delete from modules where module_id = ?";
        await db.execute(sql , [module_id]);


        res.status(200).json({
            message : "Module deleted successfully"
        });

    }catch(error){
        res.status(500).json({message : error.message});
    }
})


module.exports = router;