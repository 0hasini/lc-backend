const { Router } = require("express");
const instructorValidationRouter = Router();
const { UserModel } = require("../models/user");
const { QuestionModel, TopicModel } = require("../models/peerValidation");
// const {z} = require("zod");


// /post_a_topic — Add a topic
instructorValidationRouter.post("/post_a_topic", async (req, res) => {
    try {
      // Make sure instructor is logged in
      if (!req.user) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
      }
  
      const instructorId = req.user._id;
      const { topic } = req.body;
  
      if (!topic || topic.trim() === "") {
        return res.status(400).json({ success: false, message: "Topic is required" });
      }
  
      // Auto-increment 'id' field
      const lastTopic = await TopicModel.findOne({}).sort({ id: -1 }).exec();
      const newId = lastTopic ? lastTopic.id + 1 : 1;
  
      const newTopic = new TopicModel({
        instructorId,
        topic,
        id: newId
      });
  
      await newTopic.save();
  
      res.status(201).json({ success: true, message: "Topic posted successfully", topic: newTopic });
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error", error: err });
    }
  });
  
  // get all questions
  instructorValidationRouter.get("/all", async (req, res) => {
    try {
      // Fetch all questions and populate student and topic references
      const questions = await QuestionModel.find()
        .populate("studentId", "name")  // only get student name
        .populate("topicId", "topic")   // only get topic name
        .sort({ timestamp: -1 });       // newest first
  
      // Map to frontend-friendly format
      // Map to frontend-friendly format
        const formatted = questions.map(q => ({
            id: q._id,
            questionNo: q.questionNo,  // Add this line
            title: q.question,
            body: q.solution || "",
            topic: q.topicId?.topic || "General",
            author: q.studentId?.name || "Unknown",
            date: q.timestamp.toLocaleDateString(),
            difficulty: q.mode,
            options: q.options,
            correctOptionIndex: q.correctOptions,
            reward: q.reward
        }));
    //   console.log(questions);
  
      res.status(200).json({ success: true, questions: formatted });
    } catch (err) {
      console.error("Error fetching all questions:", err);
      res.status(500).json({ success: false, message: "Error fetching questions", error: err.message });
    }
  });

  // get question based on id
  instructorValidationRouter.get("/:id", async (req, res) => {
    try {
      const questionNo = parseInt(req.params.id, 10);
  
      if (isNaN(questionNo)) {
        return res.status(400).json({ success: false, message: "Invalid question number" });
      }
  
      const question = await QuestionModel.findOne({ questionNo })
        .populate("studentId", "name email")
        .populate("topicId", "topic");
  
      if (!question) {
        return res.status(404).json({ success: false, message: "Question not found" });
      }
  
      // Map for frontend
      const formattedQuestion = {
        id: question.questionNo,            // use questionNo as unique id
        questionNo: question.questionNo,
        title: question.question,
        body: question.solution || "",
        topic: question.topicId?.topic || "General",
        author: question.studentId?.name || "Unknown",
        date: question.timestamp.toLocaleDateString(),
        options: question.options,
        correctOptions: question.correctOptions,
        reward: question.reward
      };
  
      res.json({ success: true, question: formattedQuestion });
    } catch (err) {
      console.error("Error fetching question:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
  
// try {
    //     const { topic } = req.body;

    //     // Find the topic with the highest id
    //     const lastTopic = await TopicModel.findOne().sort({ id: -1 }).limit(1);
    //     const nextId = lastTopic ? lastTopic.id + 1 : 1;

    //     const newTopic = new TopicModel({
    //         topic,
    //         instructorId: req.id,
    //         id: nextId
    //     });

    //     await newTopic.save();

    //     res.json({ 
    //         msg: "Topic added successfully", 
    //         topic: newTopic 
    //     });
    // } catch (e) {
    //     console.error("Error adding topic:", e);
    //     res.status(500).json({ 
    //         error: e
    //     });
    // }

// /all — All questions in descending order
// instructorValidationRouter.get("/all", async (req, res) => {
//     try {
//         const questions = await QuestionModel.find().sort({ timestamp: -1 });
//         res.json({ 
//             questions,
//             msg: "fetched all questions"
//         });
//     } catch (e) {
//         console.error("Error is:", e);
//         res.status(500).json({ 
//             error: e
//         });
//     }
// });

// // /topics — All topics with number of questions
// instructorValidationRouter.get("/topics_no", async (req, res) => {
//     try {
//         const topics = await TopicModel.aggregate([
//             {
//                 $lookup: {
//                     from: "questions",
//                     localField: "_id",
//                     foreignField: "topicId",
//                     as: "questions"
//                 }
//             },
//             {
//                 $project: {
//                     topic: 1,
//                     questionCount: { $size: "$questions" }
//                 }
//             }
//         ]);
//         res.json({ topics });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /questions/topic - get all questions based on that topic
// instructorValidationRouter.get("/questions/:topicId", async (req, res) => {
//     try {
//         const topic = await TopicModel.find({
//             id: req.params.topicId
//         })

//         if(!topic){
//             return res.status(404).json({ 
//                 error: "Topic with that id not found" 
//             });
//         }

//         const questions = await QuestionModel.find({ 
//             topicId: topic._id
//         });

//         if(!questions){
//             return res.status(404).json({ 
//                 error: "Questions of that topic are none" 
//             });
//         }

//         res.json({ 
//             questions,
//             msg: "fetched questions of that topicId" 
//         });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// /questionNo/delete — Delete a question
// instructorValidationRouter.delete("/question/:no/delete", userMiddleWare, instructorOnlyMiddleWare, async (req, res) => {
//     try {
//         const q = await QuestionModel.findOneAndDelete({ 
//             questionNo: parseInt(req.params.no) 
//         });

//         if (!q) return res.status(404).json({ 
//             error: "Question not found to delete" 
//         });

//         res.json({
//             msg: "Question deleted successfully" 
//         });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });


// /questionNo/delete — Delete a question
// instructorValidationRouter.delete("/question/:no/delete", async (req, res) => {
//     try {
//         const questionNoToDelete = parseInt(req.params.no);

//         // 1. Delete the question
//         const deletedQuestion = await QuestionModel.findOneAndDelete({ 
//             questionNo: questionNoToDelete 
//         });

//         if (!deletedQuestion) {
//             return res.status(404).json({ 
//                 error: "Question not found to delete" 
//             });
//         }

//         const questionId = deletedQuestion._id;
//         const rewardValue = deletedQuestion.reward || 1;


//         // 2. Decrement questionNo of all questions after this one
//         await QuestionModel.updateMany({ 
//                 questionNo: { 
//                     $gt: questionNoToDelete 
//                 } 
//             },
//             { 
//                 $inc: { 
//                     questionNo: -1 
//                 } 
//             }
//         );

//         // 3. Remove question from SolvedQuestionsModel and rollback rewards
//         const solvedDocs = await SolvedQuestionsModel.find({ 
//             "solvedQuestions.questionId": questionId 
//         });

//         for (const doc of solvedDocs) {
//             const originalLength = doc.solvedQuestions.length;

//             // Extract solved record
//             const solvedEntry = doc.solvedQuestions.find(q => q.questionId.toString() === questionId.toString());

//             // Only refund if the answer was correct
//             if (solvedEntry?.isCorrect) {
//                 await UserModel.findByIdAndUpdate(doc.studentId, {
//                     $inc: { 
//                         totalTokens: -rewardValue 
//                     }
//                 });
//             }

//             // Remove the entry
//             doc.solvedQuestions = doc.solvedQuestions.filter(q => q.questionId.toString() !== questionId.toString());

//             if (doc.solvedQuestions.length < originalLength) {
//                 await doc.save();
//             }
//         }

//         return res.json({ msg: "Question deleted successfully and references cleaned up" });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });


// // /questionNo/solution — View a question’s solution
// instructorValidationRouter.get("/question/:no/solution", async (req, res) => {
//     try {
//         const q = await QuestionModel.findOne({ 
//             questionNo: parseInt(req.params.no) 
//         });
//         if (!q){ 
//             return res.status(404).json({ 
//                 error: "Question not found" 
//             });
//         }

//         const topic = await TopicModel.find({
//             _id: q.topicId
//         })
//         if(!topic){
//             return res.status(404).json({
//                 msg: "topic not found"
//             })
//         }

//         res.json({
//             topic: topic.topic,
//             question: q.question,
//             options: q.options,
//             solution: q.solution
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

module.exports = {
    instructorValidationRouter
};
