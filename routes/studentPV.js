const {Router} = require("express"); 
const studentValidationRouter = Router(); 
const {UserModel} = require("../models/user");
const {QuestionModel, TopicModel, SolvedQuestionsModel} = require("../models/peerValidation");


studentValidationRouter.get("/solved", async (req, res) => {
    try {
      // Make sure user is logged in
      if (!req.user) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
      }
  
      const studentId = req.user._id; // comes from Google OAuth session
  
      const solved = await SolvedQuestionsModel.findOne({ studentId })
        .populate("solvedQuestions.questionId", "question mode reward") // populate question info
        .exec();
  
      if (!solved) {
        return res.status(200).json({ success: true, solvedQuestions: [] });
      }
  
      res.status(200).json({ success: true, solvedQuestions: solved.solvedQuestions });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Error fetching solved questions", error: err });
    }
  });

studentValidationRouter.post("/post", async (req, res) => {
    try {
      const { topicId, question, solution, options, correctOptionIndex, difficulty } = req.body;
      const studentId = req.user._id; // assuming req.user is set by auth middleware
  
      // Validate required fields
      if (!topicId || !question || !solution || !options || options.length < 2 || correctOptionIndex === undefined || !difficulty) {
        return res.status(400).json({ success: false, message: "Missing required fields or invalid options" });
      }
  
      // Check topic exists
      const topic = await TopicModel.findById(topicId);
      if (!topic) {
        return res.status(404).json({ success: false, message: "Topic not found" });
      }
  
      // Optional: automatically assign question number
      const lastQuestion = await QuestionModel.findOne().sort({ questionNo: -1 });
      const questionNo = lastQuestion ? lastQuestion.questionNo + 1 : 1;
  
      // Create new question
      const newQuestion = await QuestionModel.create({
        studentId,
        topicId,
        questionNo,
        question,
        mode: difficulty,
        options: options.map(opt => opt.text), // store only text
        correctOptions: correctOptionIndex,
        solution,
        reward: 2 // default reward
      });
  
      res.status(201).json({ success: true, message: "Question posted successfully", question: newQuestion });
    } catch (err) {
      console.error("Error posting question:", err);
      res.status(500).json({ success: false, message: "Error posting question", error: err.message });
    }
  });

studentValidationRouter.get("/topics", async (req, res) => {
  try {
    const topics = await TopicModel.find()
      .populate("instructorId", "name email"); 

    return res.status(200).json({
      success: true,
      topics,
    });
  } catch (err) {
    console.error("Error fetching topics:", err);
    return res.status(500).json({
      success: false,
      message: "Error fetching topics",
    });
  }
});

studentValidationRouter.get("/my_questions", async (req, res) => {
  try {
    const studentId = req.user._id; // assuming req.user is set by auth middleware

    // Find all questions posted by this student
    const questions = await QuestionModel.find({ studentId })
      .populate("topicId", "topic instructorId") // include topic name & instructor
      .sort({ timestamp: -1 }); // newest first

    res.status(200).json({
      success: true,
      questions,
    });
  } catch (err) {
    console.error("Error fetching student's questions:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching your questions",
      error: err.message,
    });
  }
});


//   studentValidationRouter.get("/solved/count", async (req, res) => {
//     try {
//       if (!req.user) {
//         return res.status(401).json({ success: false, message: "Not authenticated" });
//       }
  
//       const studentId = req.user._id;
  
//       const solved = await SolvedQuestionsModel.findOne({ studentId })
//         .populate("solvedQuestions.questionId", "mode")
//         .exec();
  
//       if (!solved) {
//         return res.status(200).json({ 
//           success: true, 
//           solvedSummary: { easy: 0, medium: 0, hard: 0 } 
//         });
//       }
  
//       // Count per mode
//       const summary = solved.solvedQuestions.reduce((acc, entry) => {
//         const mode = entry.questionId?.mode;
//         if (mode) {
//           acc[mode] = (acc[mode] || 0) + 1;
//         }
//         return acc;
//       }, { easy: 0, medium: 0, hard: 0 });
  
//       res.status(200).json({ success: true, solvedSummary: summary });
//     } catch (err) {
//       console.error(err);
//       res.status(500).json({ success: false, message: "Error fetching solved summary", error: err });
//     }
//   });
  

// studentValidationRouter.get("/all", async (req, res) => {
//     try {
//         const questions = await QuestionModel.find().sort({ timestamp: -1 });
//         res.json({ 
//             questions 
//         });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// //get all topics
// studentValidationRouter.get("/topics", async (req, res) => {
//     try {
//         const topics = await TopicModel.find(
//             {}, 
//             { topic: 1 }
//         ); // Only return the 'topic' field

//         res.json({ 
//             topics 
//         });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });


// //get topic based on it's id
// studentValidationRouter.get("/topic/:id", async (req, res) => {
//     try {
//         const topic = await TopicModel.find({
//             id: req.params.topicId
//         })

//         if(!topic){
//             return res.status(404).json({ 
//                 error: "Topic with that id not found" 
//             });
//         }

//         res.json({ 
//             topic,
//             msg: "fetched topic with id"
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });


// // /topics - all topics with number of questions
// // gives only the topic names with the count
// studentValidationRouter.get("/topics_no", async (req, res) => {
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
// studentValidationRouter.get("/questions/:topicId", async (req, res) => {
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

// // /post_a_question - post a question
// studentValidationRouter.post("/post_a_question", async (req, res) => {
//     try {
//         const { topicId, question, options, solution, correctOptions, type } = req.body;

//         const topic = await TopicModel.find({
//             id: topicId
//         })

//         if(!topic){
//             return res.status(404).json({ 
//                 error: "Topic with that id not found" 
//             });
//         }

//         const last = await QuestionModel.findOne().sort({ 
//             questionNo: -1 
//         });
        
//         const nextNo = last ? last.questionNo + 1 : 1;

//         const newQuestion = new QuestionModel({
//             studentId: req.id,
//             topicId: topic._id,
//             question,
//             options,
//             solution,
//             correctOptions,
//             type,
//             questionNo: nextNo
//         });

//         await newQuestion.save();
//         res.json({ 
//             msg: "Question posted", 
//             question: newQuestion 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });


// // /questionNo - get a specific question
// studentValidationRouter.get("/question/:no", async (req, res) => {
//     try {

//         const q = await QuestionModel.findOne({ 
//             questionNo: parseInt(req.params.no) 
//         }).populate("topicId");

//         if (!q){ 
//             return res.status(404).json({ 
//                 error: "Question not found" 
//             });
//         }

//         res.json({ 
//             question: q 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /questionNo/solution - get specific question with solution
// studentValidationRouter.get("/question/:no/solution", async (req, res) => {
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

// // /my_questions - all questions posted by student
// studentValidationRouter.get("/my_questions", async (req, res) => {
//     try {
//         const questions = await QuestionModel.find({ 
//             studentId: req.id 
//         });

//         res.json({ 
//             questions 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /solved_questions - all solved questions
// studentValidationRouter.get("/solved_questions", async (req, res) => {
//     try {
//         const record = await SolvedQuestionsModel.findOne({ 
//             studentId: req.id 
//         }).populate("solvedQuestions.questionId");

//         res.json({ 
//             solved: record?.solvedQuestions || [] 
//         });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });




// // /my_questions_no - count of questions posted
// studentValidationRouter.get("/my_questions_no", async (req, res) => {
//     try {
//         const count = await QuestionModel.countDocuments({ 
//             studentId: req.id 
//         });

//         res.json({ count });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /solved_questions_no - count of solved questions
// studentValidationRouter.get("/solved_questions_no", async (req, res) => {
//     try {
//         const record = await SolvedQuestionsModel.findOne({ 
//             studentId: req.id 
//         });

//         res.json({ 
//             count: record?.solvedQuestions.length || 0 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// //when clicked on submit after solving a question, it'll be added to the SolvedQuestionModel
// studentValidationRouter.post("/question_solved", async (req, res) => {
//     try {

//         const { questionNo, selectedOption } = req.body;

//         const question = await QuestionModel.find({
//             questionNo
//         });

//         if (!question) {
//             return res.status(404).json({ error: "Question not found" });
//         }

//         const isCorrect = question.correctOptions === selectedOption;

//         let solvedDoc = await SolvedQuestionsModel.findOne({ 
//             studentId: req.id 
//         });

//         // if student solved 0 questions before this
//         if (!solvedDoc) {
//             solvedDoc = new SolvedQuestionsModel({ 
//                 studentId: req.id, 
//                 solvedQuestions: [] 
//             });
//         }

//         const alreadySolved = solvedDoc.solvedQuestions.some(
//             q => q.questionId.toString() === questionId
//         );

//         if (alreadySolved) {
//             return res.status(400).json({ error: "Question already solved" });
//         }

//         solvedDoc.solvedQuestions.push({
//             questionId: question._id,
//             selectedOptions: selectedOption,
//             isCorrect
//         });

//         await solvedDoc.save();

//         // Optional: reward tokens if correct
//         // IMPORTANT
//         if (isCorrect) {
//             await UserModel.findByIdAndUpdate(
//                 req.id,
//                 {
//                     $inc: { 
//                         totalTokens: question.reward || 1 
//                     }
//                 }
//             );
//         }

//         res.json({ 
//             msg: "Question submitted", 
//             isCorrect 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });



// // /solved_questions_easy
// studentValidationRouter.get("/solved_questions_easy", async (req, res) => {
//     try {
//         const record = await SolvedQuestionsModel.findOne({ 
//             studentId: req.id 
//         }).populate("solvedQuestions.questionId");

//         const easyCount = record?.solvedQuestions.filter(q => q.questionId?.type === "easy").length || 0;

//         res.json({ 
//             count: easyCount 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /solved_questions_medium
// studentValidationRouter.get("/solved_questions_medium", async (req, res) => {
//     try {
//         const record = await SolvedQuestionsModel.findOne({ 
//             studentId: req.id 
//         }).populate("solvedQuestions.questionId");

//         const mediumCount = record?.solvedQuestions.filter(q => q.questionId?.type === "medium").length || 0;
//         res.json({ 
//             count: mediumCount 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /solved_questions_hard
// studentValidationRouter.get("/solved_questions_hard", async (req, res) => {
//     try {
//         const record = await SolvedQuestionsModel.findOne({ 
//             studentId: req.id 
//         }).populate("solvedQuestions.questionId");

//         const hardCount = record?.solvedQuestions.filter(q => q.questionId?.type === "hard").length || 0;
        
//         res.json({ 
//             count: hardCount 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /tokens - get student's total tokens
// studentValidationRouter.get("/tokens", async (req, res) => {
//     try {
//         const user = await UserModel.findById(req.id);
//         res.json({ 
//             tokens: user?.totalTokens || 0 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /rank - rank based on tokens
// studentValidationRouter.get("/rank", async (req, res) => {
//     try {
//         const users = await UserModel.find({ 
//             role: "student" 
//         }).sort({ 
//             totalTokens: -1 
//         });

//         const index = users.findIndex(user => user._id.toString() === req.id.toString());
//         res.json({ 
//             rank: index + 1 
//         });

//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /profile
// studentValidationRouter.get("/profile", async (req, res) => {
//     try {
//         const users = await UserModel.find({ 
//             role: "student" 
//         }).sort({ 
//             totalTokens: -1 
//         });

//         const index = users.findIndex(user => user._id.toString() === req.id.toString());

//         const user = users[index];

//         res.json({
//             fullName: user.fullName,
//             rank: index + 1,
//             totalTokens: user.totalTokens || 0
//         });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });

// // /reward_history (stub — implement when reward logic is stored)
// studentValidationRouter.get("/reward_history", async (req, res) => {
//     try {
//         // Placeholder response — depends on how reward data is stored
//         res.json({ message: "Reward history not implemented yet" });
//     } catch (e) {
//         console.log("Error is: ", e);
//         res.status(500).json({ 
//             error: e 
//         });
//     }
// });


module.exports = {
    studentValidationRouter
}