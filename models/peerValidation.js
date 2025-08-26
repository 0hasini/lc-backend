const mongoose = require("mongoose")
const Schema = mongoose.Schema;
const ObjectId = Schema.Types.ObjectId;


const questionSchema = new Schema({
    studentId: { 
        type: ObjectId, 
        ref: 'User' 
    },
    topicId: {
        type: ObjectId, 
        ref: 'Topic'
    },
    questionNo: {
        type: Number //increments by itself
    },
    question: { 
        type: String, 
        required: true 
    },
    mode: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        required: true
    },
    options: [{ 
        type: String, 
        required: true 
    }], // All options (MCQ)
    correctOptions: { 
        type: Number, 
        required: true 
    }, // Index of correct options
    solution: { 
        type: String 
    },
    reward: { 
        type: Number, 
        default: 2
    }, //can be changed by the instructor or idk
    timestamp: { 
        type: Date, 
        default: Date.now 
    }
});

const topicSchema = new Schema({
    instructorId: {
        type: ObjectId, 
        ref: 'User'
    },
    topic: {
        type: String
    },
    id: {
        type: Number, //increments itself
        required: true
    }
})

const solvedQuestionsSchmea = new Schema({
    studentId: { 
        type: ObjectId, 
        ref: 'User', 
        required: true 
    },
    solvedQuestions: [{
        questionId: { 
            type: ObjectId, 
            ref: 'Question' 
        },
        selectedOptions: { 
            type: Number 
        }, //index number 
        isCorrect: { 
            type: Boolean 
        },
        solvedAt: { 
            type: Date, 
            default: Date.now 
        }
    }]
})


//reward will be canceld if a student got it for solving a question which has been deleted later on by the instructor
const rewardHistorySchema = new Schema({
    studentId: {
        type: ObjectId,
        ref: 'User'
    },
    description: {
        type: String,
        required: true
    },
    reward: {
        type: Number,
        default: 1, //dk about this
        required: true
    }
})

const QuestionModel = mongoose.model('Question', questionSchema);
const TopicModel = mongoose.model('Topic', topicSchema);
const SolvedQuestionsModel = mongoose.model('SolvedQuestions', solvedQuestionsSchmea)

module.exports = {
  QuestionModel,
  TopicModel,
  SolvedQuestionsModel
};
