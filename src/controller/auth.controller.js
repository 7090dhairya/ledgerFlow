const userModel = require("../models/user.model")
let jwt = require("jsonwebtoken")
const emailService = require("../services/email.service")


async function userRegisterController(req,res){
    try {
        const {email, password, name} = req.body

        let userexists = await userModel.findOne({ email })

        if(userexists){
            return res.status(422).json({
                message:"user already exists",
                status:"failed"
            })
        }

        let user = await userModel.create({
            email,password,name
        })

        let token = jwt.sign(
            {userId:user._id},
            process.env.SECRET_KEY,
            { expiresIn:"3d" }
        )

        res.cookie("token", token)

       emailService.sendRegistrationEmail(user.email,user.name)

return res.status(201).json({
    user:{
        _id:user._id,
        email:user.email,
        name:user.name
    },
    token
})

    } catch(err){
    console.log("REGISTER ERROR FULL:", err)
    return res.status(500).json({
        message: err.message,
        stack: err.stack
    })
}
}


async function userLoginController(req,res){
    try{
        let {email,password} = req.body
        let user = await userModel.findOne({email}).select("+password")
        if(!user){
            return res.status(401).json({
                message: "either the email or the password is wrong"
            })
        }

        let passwordcorrect = await user.comparePassword(password)
        if(!passwordcorrect){
            return res.status(401).json({message:"either the email or the password is wrong"})
        }
        let token = jwt.sign(
            {userId:user._id},
            process.env.SECRET_KEY,
            { expiresIn:"3d" }
        )

        res.cookie("token", token)

        res.status(200).json({
            user:{
                _id:user._id,
                email:user.email,
                name:user.name
            }
        })




    }
    catch(err){

    console.log("LOGIN ERROR:", err)
    return res.status(500).json({ message: "server error" })

    
    }
}

module.exports = {
    userRegisterController,
    userLoginController
}