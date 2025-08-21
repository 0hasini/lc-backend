const {Router} = require("express"); 
const studentRouter = Router(); 
const {UserModel} = require("../models/user");
const {QuestionModel} = require("../models/peerValidation");
const {AssignmentModel, SubmissionModel, ReviewModel} = require("../models/peerAssessment")

module.exports = {
    studentRouter
}