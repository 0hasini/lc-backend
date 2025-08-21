const mongoose = require("mongoose")
// import { boolean } from 'zod/v4';
const Schema = mongoose.Schema;
const ObjectId = mongoose.ObjectId;

// Assignment by Instructor
const assignmentSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  id: {
    type: Number,
    required: true //increments by itself
  },
  description: String,
  instructorId: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  deadline: Date,
  postedAt: {
    type: Date,
    default: Date.now
  }
});

// Submission by Student
const submissionSchema = new Schema({
  assignmentId: {
    type: ObjectId,
    ref: 'Assignment',
    required: true
  },
  id: {
    type: Number,
    required: true //increments by itself
  },
  studentId: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  content: String, // url
  submittedAt: Date,
  reviewStatus: {
    type: String,
    enum: ['reviewed', 'review_in_progress', 'peer_assignment_review', null],
    default: null
  }
});

// Review by Reviewer
const reviewSchema = new Schema({
  submission: {
    type: ObjectId,
    ref: 'Submission',
    required: true
  },
  reviewerId: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  score: Number,
  isFlagged: {
    type: Boolean,
    default: false
  },
  reviewedAt: {
    type: Date,
    default: Date.now
  }
});

const AssignmentModel = mongoose.model('Assignment', assignmentSchema);
const SubmissionModel = mongoose.model('Submission', submissionSchema);
const ReviewModel = mongoose.model('Review', reviewSchema);

module.exports = {
    AssignmentModel,
    SubmissionModel,
    ReviewModel
}