require("dotenv").config();
const express = require("express");
const cors = require("cors");
const {UserModel} = require("./models/user");
const mongoose = require("mongoose");
const { studentRouter } = require("./routes/student");
const { authRouter } = require("./routes/auth");
const { userRouter } = require("./routes/user");
const {generalRouter} = require("./routes/general");
const { studentAssessmentRouter } = require("./routes/studentPA");
const { studentValidationRouter } = require("./routes/studentPV");
const { instructorAssessmentRouter } = require("./routes/instructorPA");
const { instructorValidationRouter } = require("./routes/instructorPV");
const { ensureAuthenticated, ensureRole } = require("./middlewares/auth");

const passport = require("./config/passport");
const session = require("express-session");


const app = express();
app.use(express.json());

// Enable CORS
app.use(cors({
  origin: "http://localhost:5173", // frontend URL
  credentials: true               // allow cookies/session to be sent
}));

app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: true,
      cookie: { secure: false }, // false for localhost
    })
);

app.use(passport.initialize());
app.use(passport.session());

// auth routes
app.use("/auth", authRouter);
app.use("/user", userRouter); // common for both instructor and student
app.use("/", generalRouter); // no auth/role nothing needed, ex: leaderboard(name, totalTokens)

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

if (process.env.NODE_ENV === "development") {
  const { devRouter } = require("./routes/dev");
  app.use("/dev", devRouter);
}


async function main(){
    await mongoose.connect(process.env.MONGO_URL)
    app.listen(3000);
    console.log("listening to port 3000");
}

main();