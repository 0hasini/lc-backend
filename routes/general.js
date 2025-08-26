const {Router} = require("express"); 
const generalRouter = Router();
const {UserModel} = require("../models/user");

generalRouter.get("/leaderboard", async (req, res) => {
    try{
        const students = await UserModel.find({
            role: "student"
        }).select(
            "name totalTokens _id"
        ).sort({
            totalTokens: -1
        })
        return res.json({
            students,
            message: "leaderboard extracted successfully"
        })
    }catch(err){
        console.error(err);
        res.status(500).json({ 
            message: "Internal server error" 
        });
    }
})




// WROTE A PROGRESS ENDPOINT IN SV
// get number of questions based on mode 
// generalRouter.get("/questions/mode", async (req, res) => {
//     try {
//         const counts = await QuestionModel.aggregate([{
//             $group: {
//                 _id: "$mode", // group by mode
//                 count: { $sum: 1 } // count how many questions per mode
//             }
//         }
//         ]);

//       // format result as { easy: 5, medium: 10, hard: 3 }
//         const formatted = counts.reduce((acc, curr) => {
//             acc[curr._id] = curr.count;
//             return acc;
//         }, { easy: 0, medium: 0, hard: 0 }); // default 0 if no questions exist
  
//         res.status(200).json({ 
//             success: true, 
//             data: formatted 
//         });

//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ 
//             success: false, 
//             message: "Server error" 
//         });
//     }
// });
  

module.exports = {
    generalRouter
}