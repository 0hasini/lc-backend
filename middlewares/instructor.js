async function instructorOnlyMiddleWare(req, res, next) {
    try {
        const user = await UserModel.findById(req.id);
        if (user.role !== "instructor") {
            return res.status(403).json({ 
                error: "Access denied. Instructor only." 
            });
        }
        next();
    } catch (err) {
        console.error("Instructor middleware error:", err);
        return res.status(500).json({ 
            error: e
        });
    }
}

module.exports = {
    instructorOnlyMiddleWare
}
