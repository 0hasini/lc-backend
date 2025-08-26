const {Router} = require("express"); 
const studentRouter = Router(); 
const {UserModel} = require("../models/user");
const {QuestionModel, SolvedQuestionsModel } = require("../models/peerValidation");
const {AssignmentModel, SubmissionModel, ReviewModel} = require("../models/peerAssessment")
const {ensureAuthenticated} = require("../middlewares/auth");

studentRouter.get("/progress", async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
      }
  
      const studentId = req.user._id;
  
      // 1️⃣ Get total questions grouped by mode
      const totalCounts = await QuestionModel.aggregate([
        { $group: { _id: "$mode", count: { $sum: 1 } } }
      ]);
  
      const totals = totalCounts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, { easy: 0, medium: 0, hard: 0 });
  
      // 2️⃣ Get solved questions grouped by mode for this student
      const solved = await SolvedQuestionsModel.findOne({ studentId })
        .populate("solvedQuestions.questionId", "mode")
        .exec();
  
      const solvedSummary = solved
        ? solved.solvedQuestions.reduce((acc, entry) => {
            const mode = entry.questionId?.mode;
            if (mode) acc[mode] = (acc[mode] || 0) + 1;
            return acc;
          }, { easy: 0, medium: 0, hard: 0 })
        : { easy: 0, medium: 0, hard: 0 };
  
      // 3️⃣ Return both
      res.status(200).json({
        success: true,
        data: {
          totals,
          solved: solvedSummary
        }
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: "Error fetching progress",
        error: err
      });
    }
  });

module.exports = {
    studentRouter
}