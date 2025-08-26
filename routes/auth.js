const {Router} = require("express"); 
const authRouter = Router(); 
const {UserModel} = require("../models/user");
const passport = require("../config/passport");

// get total number of tokens
// authRouter.get("/tokens", async function(req, res){
//     const userId = req.id;
    
//     try {
//         const user = await UserModel.findOne({ _id: userId });
        
//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found"
//             });
//         }

//         return res.status(200).json({
//             success: true,
//             tokens: user.tokens || 0
//         });
//     } catch (error) {
//         console.error("Error fetching tokens:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Internal server error"
//         });
//     }
// })



authRouter.get(
    "/google",
    passport.authenticate("google", { 
      scope: ["profile", "email"],
      hd: "iiitvadodara.ac.in", 
    })
);

authRouter.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: `${process.env.FRONTEND_URL}` }),
    (req, res) => {
      if (!req.user) {
        return res.redirect(`${process.env.FRONTEND_URL}`);
      }
      // By this point, passport strategy has validated email + assigned role
      if (req.user.role === "instructor") {
        return res.redirect(`${process.env.FRONTEND_URL}/instructor/assignments`); // change to home later
      }
      return res.redirect(`${process.env.FRONTEND_URL}/student/home`);
    }
);

authRouter.get("/me", (req, res) => {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ success: false, message: "Not authenticated" });
  }

  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      tokens: req.user.totalTokens
    }
  });
});

authRouter.post("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Error logging out", error: err });
      }
      res.clearCookie("connect.sid"); // clear session cookie
      return res.status(200).json({ success: true, message: "Logged out successfully" });
    });
  });
});

module.exports = {
    authRouter
}
