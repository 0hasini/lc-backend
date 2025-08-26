// common for both instructor and student

const {Router} = require("express"); 
const userRouter = Router(); 
const {TopicModel} = require("../models/peerValidation");

// get topic name with number of questions on that topic
userRouter.get("/topics", async (req, res) => {
    try {
      const topicsWithCount = await TopicModel.aggregate([
        {
          $lookup: {
            from: "questions",         // collection name in MongoDB
            localField: "_id",         // Topic _id
            foreignField: "topicId",   // Question.topicId
            as: "questions"
          }
        },
        {
          $project: {
            topic: 1,
            id: 1,
            questionCount: { $size: "$questions" }
          }
        }
      ]);
  
      res.json(topicsWithCount);
    } catch (err) {
      console.error("Error fetching topics with counts:", err);
      res.status(500).json({ message: "Server error" });
    }
  });
  

module.exports = {
    userRouter
}
