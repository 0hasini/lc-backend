const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const { UserModel }= require("../models/user"); // adjust path

// ================== Session serialization ==================
passport.serializeUser((user, done) => {
  done(null, user.id); // stores user.id in session
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await UserModel.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

function getRoleFromEmail(email) {
  const localPart = email.split("@")[0];

  if (/^\d+$/.test(localPart)) {
    return "student";
  }
  return "instructor";
}

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: "/auth/google/callback",
      scope: ["profile", "email"],
      prompt: "select_account",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;

        if (!email.endsWith("iiitvadodara.ac.in")) {
          return done(null, false, {
            message: "Restricted to only IIIT Vadodara emails.",
          });
        }

        // Find or create user
        let user = await UserModel.findOne({ email });
        if (!user) {
          const role = getRoleFromEmail(email);
          user = await UserModel.create({
            email,
            name: profile.displayName,
            role,
            googleId: profile.id,
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

module.exports = passport;