const {Router} = require("express"); 
const studentAssessmentRouter = Router(); 
const {UserModel} = require("../models/user");
const {AssignmentModel, SubmissionModel, ReviewModel} = require("../models/peerAssessment");

const parseId = (id) => parseInt(id);

studentAssessmentRouter.get("/done/reviewed", async (req, res) => {
    try {
        const submissions = await SubmissionModel.find({
            studentId: req.id,
            reviewStatus: "reviewed"
        }).populate("assignmentId");

        res.json({ 
            submissions,
            msg: "Reviewed Assignments fetched successfully"
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});

studentAssessmentRouter.get("/done/reviewed/:id", async (req, res) => {
    try {
        const submission = await SubmissionModel.findOne({
            id: req.params.id,
            studentId: req.id,
            reviewStatus: "reviewed"
        }).populate("assignmentId");

        if (!submission) {
            return res.status(404).json({ error: "Submission not found" });
        }

        res.json({ 
            submission 
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});


studentAssessmentRouter.get("/done/peer_assignment_review", async (req, res) => {
    try {
        const submissions = await SubmissionModel.find({
            studentId: req.id,
            reviewStatus: "peer_assignment_review"
        }).populate("assignmentId");

        res.json({ 
            submissions,
            msg: "Peer assignment review Assignments fetched successfully"
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});

studentAssessmentRouter.get("/done/peer_assignment_review/:id", async (req, res) => {
    try {
        const submission = await SubmissionModel.findOne({
            id: req.params.id,
            studentId: req.id,
            reviewStatus: "peer_assignment_review"
        }).populate("assignmentId");

        if (!submission) {
            return res.status(404).json({ error: "Submission not found" });
        }

        res.json({ submission });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});


studentAssessmentRouter.get("/done/review_in_progress", async (req, res) => {
    try {
        const submissions = await SubmissionModel.find({
            studentId: req.id,
            reviewStatus: "review_in_progress"
        }).populate("assignmentId");

        res.json({ 
            submissions,
            msg: "Review in Progress Assignments fetched successfully"
         });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});

studentAssessmentRouter.get("/done/review_in_progress/:id", async (req, res) => {
    try {
        const submission = await SubmissionModel.findOne({
            id: req.params.id,
            studentId: req.id,
            reviewStatus: "review_in_progress"
        }).populate("assignmentId");

        if (!submission) {
            return res.status(404).json({ error: "Submission not found" });
        }

        res.json({ submission });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});


// Upcoming assignments (not yet submitted, deadline in future)
studentAssessmentRouter.get("/upcoming", async (req, res) => {
    try {
        const submittedAssignmentIds = await SubmissionModel.find({ studentId: req.id })
            .distinct("assignmentId");

        const upcoming = await AssignmentModel.find({
            _id: { $nin: submittedAssignmentIds },
            deadline: { $gte: new Date() }
        });

        res.json({ assignments: upcoming });    
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});

// Upcoming by ID
studentAssessmentRouter.get("/upcoming/:id", async (req, res) => {
    try {

        const asId = await AssignmentModel.findOne({
            id: req.params.id
        })

        if(!asId){
            return res.status(500).json({
                msg: "No Upcoming assignmnet of that ID"
            })
        }

        const submission = await SubmissionModel.findOne({
            studentId: req.id,
            assignmentId: asId._id
        });

        if (submission) {
            return res.status(400).json({ error: "Already submitted" });
        }

        const assignment = await AssignmentModel.findOne({
            _id: asId._id,
            deadline: { $gte: new Date() }
        });

        if (!assignment) {
            return res.status(404).json({ error: "Assignment not found or expired" });
        }

        res.json({ assignment });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});

// Missing assignments (not submitted, deadline passed)
studentAssessmentRouter.get("/missing", async (req, res) => {
    try {
        const submittedAssignmentIds = await SubmissionModel.find({ studentId: req.id })
            .distinct("assignmentId");

        const missing = await AssignmentModel.find({
            _id: { $nin: submittedAssignmentIds },
            deadline: { $lt: new Date() }
        });

        res.json({ assignments: missing });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ error: "Server error" });
    }
});


module.exports = {
    studentAssessmentRouter
}