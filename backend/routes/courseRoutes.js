const express = require('express')
const router = express.Router()

const  {
    getAllCourses,
    addCourse,
    getCourseById,
    updateByCourseId,
    deleteById,
} =require('../controllers/courseController')
// const { authenticate, authorise } = require('../middleware/auth.middleware')

// ---------------------course router-----------------------
router.post('/add',authenticate,authorise('admin'),addCourse)
router.get('/all',authenticate,authorise('admin','staff'),getAllCourses)
router.get('/:courseId',authenticate,authorise('admin','staff'),getCourseById)
router.put('/update/:courseId',authenticate,authorise('admin'),updateByCourseId)
router.delete('/:courseId',authenticate,authorise('admin'),deleteById)

module.exports=router