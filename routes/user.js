const {Router} = require("express"); 
const userRouter = Router(); 
const {UserModel} = require("../models/user");
const passport = require("../config/passport");

// get total number of tokens
// userRouter.get("/tokens", async function(req, res){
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



userRouter.get(
    "/google",
    passport.authenticate("google", { scope: ["profile", "email"] })
);

userRouter.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/login" }),
    (req, res) => {
      if (!req.user) {
        return res.redirect("/login");
      }
      // By this point, passport strategy has validated email + assigned role
      if (req.user.role === "instructor") {
        return res.redirect("/instructor/dashboard");
      }
      return res.redirect("/student/dashboard");
    }
);

userRouter.post("/logout", (req, res, next) => {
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
    userRouter
}