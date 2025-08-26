// routes/devAuth.js
const { Router } = require("express");
const { UserModel } = require("../models/user");
const devRouter = Router();

devRouter.get("/login-instructor", async (req, res) => {
  // check you are in dev mode
  if (process.env.NODE_ENV !== "development") {
    return res.status(403).json({ message: "Forbidden" });
  }

  let user = await UserModel.findOne({ email: "mock2.instructor@iiitvadodara.ac.in" });
  if (!user) {
    user = await UserModel.create({
      email: "mock2.instructor@iiitvadodara.ac.in",
      name: "Mock Instructor 2",
      role: "instructor",
      googleId: "mock-google-id-789"
    });
  }

  // simulate session
  req.login(user, err => {
    if (err) return res.status(500).json({ message: "Error logging in", error: err });
    return res.redirect(`${process.env.FRONTEND_URL}/instructor/assignments`);
  });
});

module.exports = { devRouter };
