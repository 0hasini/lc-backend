function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
      return next();
    }
    return res.redirect("/login"); // or res.status(401).json({ message: "Unauthorized" });
  }
  
  function ensureRole(role) {
    return function (req, res, next) {
      if (!req.isAuthenticated()) {
        return res.redirect("/login");
      }
      if (req.user.role !== role) {
        return res.status(403).json({ message: "Forbidden: Wrong role" });
      }
      next();
    };
  }
  
module.exports = { 
    ensureAuthenticated, 
    ensureRole 
};
  