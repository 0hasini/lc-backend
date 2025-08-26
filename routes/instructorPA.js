const {Router} = require("express"); 
const instructorAssessmentRouter = Router(); 
const {UserModel} = require("../models/user");
const {AssignmentModel, SubmissionModel, ReviewModel} = require("../models/peerAssessment")
const parseId = (id) => parseInt(id);

instructorAssessmentRouter.post("/create", async (req, res) => {
    try {
      // Check instructor is logged in
      if (!req.user) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
      }
  
      const instructorId = req.user._id;
      const { title, description, dueDate, dueTime } = req.body;
  
      if (!title || !dueDate || !dueTime) {
        return res.status(400).json({ success: false, message: "Title, dueDate and dueTime are required" });
      }
  
      // Auto-increment `id`
      const lastAssignment = await AssignmentModel.findOne().sort({ id: -1 }).exec();
      const newId = lastAssignment ? lastAssignment.id + 1 : 1;
  
      const newAssignment = new AssignmentModel({
        id: newId,
        title,
        description,
        instructorId,
        dueDate: new Date(dueDate), // store proper Date
        dueTime
      });
  
      await newAssignment.save();
  
      return res.status(201).json({
        success: true,
        message: "Assignment created successfully",
        assignment: newAssignment
      });
    } catch (err) {
      console.error("Error creating assignment:", err);
      return res.status(500).json({ success: false, message: "Server error", error: err });
    }
  });

  instructorAssessmentRouter.get("/count", async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
      }
  
      // Make sure only instructors can use this route
      if (req.user.role !== "instructor") {
        return res.status(403).json({ success: false, message: "Forbidden: only instructors can view counts" });
      }
  
      // Fetch all assignments created by this instructor
      const assignments = await AssignmentModel.find({ instructorId: req.user._id }).lean();
  
      // Fetch all students
      const students = await UserModel.find({ role: "student" }).select("_id").lean();
      const totalStudents = students.length;
  
      let results = [];
  
      for (const assignment of assignments) {
        // Count submissions for this assignment
        const submissionsCount = await SubmissionModel.countDocuments({
          assignmentId: assignment._id,
        });
  
        results.push({
          assignmentId: assignment._id,
          title: assignment.title,
          totalStudents,
          submitted: submissionsCount,
          missing: totalStudents - submissionsCount,
        });
      }
  
      return res.status(200).json({ success: true, counts: results });
    } catch (err) {
      console.error("Error in /count:", err);
      return res.status(500).json({ success: false, message: "Server error", error: err });
    }
  });

  
// get all upcoming assignments
instructorAssessmentRouter.get("/upcoming", async (req, res) => {
    try {
      const now = new Date();
  
      const assignments = await AssignmentModel.find({ dueDate: { $gt: now } }).lean();
  
      const totalStudents = await UserModel.countDocuments({ role: "student" });
  
      const assignmentsWithCounts = await Promise.all(assignments.map(async (assignment) => {
        const submissionCount = await SubmissionModel.countDocuments({ assignmentId: assignment._id });
        return {
          ...assignment,
          submissionCount,
          yetToSubmitCount: totalStudents - submissionCount,
          totalStudents,
        };
      }));
  
      res.json({ success: true, assignments: assignmentsWithCounts });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
  
  // GET closed assignments (dueDate <= now)
  instructorAssessmentRouter.get("/closed", async (req, res) => {
    try {
      const now = new Date();
  
      const assignments = await AssignmentModel.find({ dueDate: { $lte: now } }).lean();
  
      const totalStudents = await UserModel.countDocuments({ role: "student" });
  
      const assignmentsWithCounts = await Promise.all(assignments.map(async (assignment) => {
        const submissionCount = await SubmissionModel.countDocuments({ assignmentId: assignment._id });
        return {
          ...assignment,
          submissionCount,
          missingCount: totalStudents - submissionCount,
          totalStudents,
        };
      }));
  
      res.json({ success: true, assignments: assignmentsWithCounts });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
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