const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")

async function authmiddleware(req,res,next){

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message:"unauthorized access, token is missing"
        })
    }

    try{

        const decoded = jwt.verify(token, process.env.SECRET_KEY)

        const user = await userModel.findById(decoded.userId)

        req.user = user

        next()

    }
    catch(err){

        return res.status(401).json({
            message:"token is invalid"
        })

    }

}


async function authSystemUserMiddleware(req,res,next){
    
    const token= req.cookies.token || req.headers.authorization?.split(""[1])
    if(!token){
        return res.status(401).json({
            message:"unauthorized access, token is missing"
        })
       
    }
     try{
            const decoded = jwt.verify(token,process.env.JWT_SECRET)
            const user = await userModel.findById(decoded.userId).select("+systemUser")
            if(!user.systemUser){
               return res.status(403).json({message:"Forbidden access, not a system user"})
            }
            req.user = user

            return next()

           
        }
         catch(err){
                return res.status(401).json({message:"unauthorized access , token is invalid"})
            }

}



module.exports = {
    authmiddleware,
    authSystemUserMiddleware
}