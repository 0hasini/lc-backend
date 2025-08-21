const jwt = require("jsonwebtoken");
const {JWT_USER_PASSWORD} = require("../config");

function userMiddleWare(req, res, next){
    const token = req.headers.authorization;
    try{
        const verifiedInfo = jwt.verify(token, JWT_USER_PASSWORD);
        req.id = verifiedInfo.id;
        next();
    }catch(err){
        return res.status(403).json({
            msg: "invalid token"
        })
    }    
}

module.exports = {
    userMiddleWare
}