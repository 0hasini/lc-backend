require("dotenv").config();
const express = require("express");
const {UserModel} = require("./models/user");
const mongoose = require("mongoose");
const { studentRouter } = require("./routes/student");
const { userRouter } = require("./routes/user");
const { studentAssessmentRouter } = require("./routes/studentPA");
const { studentValidationRouter } = require("./routes/studentPV");
const { instructorAssessmentRouter } = require("./routes/instructorPA");
const { instructorValidationRouter } = require("./routes/instructorPV");
const { ensureAuthenticated, ensureRole } = require("./middlewares/auth");

const passport = require("./config/passport");
const session = require("express-session");

const app = express();
app.use(express.json());

app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: true,
    })
);

app.use(passport.initialize());
app.use(passport.session());

// auth routes
app.use("/auth", userRouter);

// Test routes
app.get("/login", (req, res) => res.send("Login Failed"));


// Protect all student routes
app.use("/student", ensureRole("student"), studentRouter);
app.use("/student/assignments", ensureRole("student"), studentAssessmentRouter);
app.use("/student/questions", ensureRole("student"), studentValidationRouter);

// Protect all instructor routes
app.use("/instructor/assignments", ensureRole("instructor"), instructorAssessmentRouter);
app.use("/instructor/questions", ensureRole("instructor"), instructorValidationRouter);

// Example dashboards (with authentication)
app.get("/student/dashboard", ensureRole("student"), (req, res) =>
  res.send("Student Dashboard")
);
app.get("/instructor/dashboard", ensureRole("instructor"), (req, res) =>
  res.send("Instructor Dashboard")
);

async function main(){
    await mongoose.connect(process.env.MONGO_URL)
    app.listen(3000);
    console.log("listening to port 3000");
}

main();