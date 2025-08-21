const {Router} = require("express"); 
const instructorAssessmentRouter = Router(); 
const {UserModel} = require("../models/user");
const {AssignmentModel, SubmissionModel, ReviewModel} = require("../models/peerAssessment")

const parseId = (id) => parseInt(id);

// get all upcoming assignments
instructorAssessmentRouter.get("/upcoming", async (req, res) => {
  try {
    const assignments = await AssignmentModel.find({
        instructorId: req.id,
        deadline: { 
            $gte: new Date() 
        }
    });

    res.json({ 
        assignments,
        msg: "fetched upcoming assignments"
    });
  } catch (e) {
    console.error("Error is: ", e);
    res.status(500).json({ 
        error: e
    });
  }
});

// Get all submissions for an upcoming assignment
instructorAssessmentRouter.get("/upcoming/:id/submissions", async (req, res) => {
    try {
        const assignment = await AssignmentModel.findOne({ 
            id: parseId(req.params.id), 
            instructorId: req.id 
        });
        if (!assignment){
            return res.status(404).json({ 
                error: "Assignment not found" 
            });
        }

        const submissions = await SubmissionModel.find({ 
            assignmentId: assignment._id 
        }).populate("studentId");

        res.json({ 
            submissions,
            msg: "fetched upcoming assignments submissions"
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e
        });
    }
});

// Get students who haven't submitted yet
instructorAssessmentRouter.get("/upcoming/:id/yet_to_submit", async (req, res) => {
    try {
        const assignment = await AssignmentModel.findOne({ 
            id: parseId(req.params.id), 
            instructorId: req.id 
        });

        if (!assignment){
            return res.status(404).json({ 
                error: "Assignment not found" 
            });
        }
        const submittedStudentIds = await SubmissionModel.find({ 
            assignmentId: assignment._id 
        }).distinct("studentId");
        const allStudents = await UserModel.find({ 
            role: "student" 
        });

        const yetToSubmit = allStudents.filter(student =>
        !submittedStudentIds.map(id => id.toString()).includes(student._id.toString())
        );

        res.json({ 
            students: yetToSubmit 
        });

    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e 
        });
    }
});

// Get closed assignments (deadline passed)
instructorAssessmentRouter.get("/closed", async (req, res) => {
    try {
            const assignments = await AssignmentModel.find({
                instructorId: req.id,
                deadline: { $lt: new Date() }
            });

        res.json({ 
            assignments,
            msg: "fetched closed assignments"
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e 
        });
    }
});

// Get all submissions for a closed assignment
instructorAssessmentRouter.get("/closed/:id/submissions", async (req, res) => {
    try {
        const assignment = await AssignmentModel.findOne({ 
            id: parseId(req.params.id), 
            instructorId: req.id 
        });

        if (!assignment){ 
            return res.status(404).json({ 
                error: "Assignment not found" 
            });
        }

        const submissions = await SubmissionModel.find({ 
            assignmentId: assignment._id 
        }).populate("studentId");

        res.json({ 
            submissions,
            msg: "fetched closed assignments submissions"
        });

    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e 
        });
    }
});

// Get students who missed submission
instructorAssessmentRouter.get("/closed/:id/missing", async (req, res) => {
    try {
        const assignment = await AssignmentModel.findOne({ 
            id: parseId(req.params.id), 
            instructorId: req.id 
        });
        if (!assignment){ 
            return res.status(404).json({ 
                error: "Assignment not found" 
            });
        }

        const submittedStudentIds = await SubmissionModel.find({ 
            assignmentId: assignment._id 
        }).distinct("studentId");

        const allStudents = await UserModel.find({ 
            role: "student" 
        });

        const missing = allStudents.filter(student =>
            !submittedStudentIds.map(id => id.toString()).includes(student._id.toString())
        );

        res.json({ 
            missing,
            msg: "fetched closed missing assignments"
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e 
        });
    }
});

// Get scores and reviewer mapping for an assignment
instructorAssessmentRouter.get("/closed/:id/scores_and_mapping", async (req, res) => {
    try {
        const assignment = await AssignmentModel.findOne({ 
            id: parseId(req.params.id), 
            instructorId: req.id 
        });
        
        if (!assignment){ 
            return res.status(404).json({ 
                error: "Assignment not found" 
            });
        }

        const submissions = await SubmissionModel.find({ 
            assignmentId: assignment._id 
        });
        const submissionIds = submissions.map(sub => sub._id);

        const reviews = await ReviewModel.find({ 
            submission: { $in: submissionIds } 
        }).populate("reviewerId").populate("submission");

        res.json({ 
            reviews
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e
        });
    }
});

// Get scores and reviewer mapping for a specific submission
instructorAssessmentRouter.get("/closed/:id/scores_and_mapping/:subid", async (req, res) => {
    try {
        const submission = await SubmissionModel.findOne({ 
            id: parseId(req.params.subid) 
        });
        if (!submission){ 
            return res.status(404).json({ 
                error: "Submission not found" 
            });
        }

        const reviews = await ReviewModel.find({ 
            submission: submission._id 
        }).populate("reviewerId");

        res.json({ 
            reviews
        });

    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e 
        });
    }
});

// Flag a review (by reviewer ID)
instructorAssessmentRouter.post("/closed/:id/scores_and_mapping/:subid/:rewid/flag", async (req, res) => {
    try {
        const submission = await SubmissionModel.findOne({ 
            id: parseId(req.params.subid) 
        });
        if (!submission) return res.status(404).json({
            error: "Submission not found" 
        });

        const reviewer = await UserModel.findOne({ 
            userId: parseId(req.params.rewid), 
            role: "student" 
        });

        if (!reviewer) return res.status(404).json({ 
            error: "Reviewer not found" 
        });

        const review = await ReviewModel.findOne({
            submission: submission._id,
            reviewerId: reviewer._id
        });

        if (!review) return res.status(404).json({
            error: "Review not found" 
        });

        review.isFlagged = true;
        await review.save();

        res.json({
            message: "Review flagged successfully" 
        });
    } catch (e) {
        console.error("Error is: ", e);
        res.status(500).json({ 
            error: e 
        });
    }
});

module.exports = {
    instructorAssessmentRouter
}