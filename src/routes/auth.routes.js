let express = require("express")
let authController = require("../controller/auth.controller")


let router = express.Router()

/*this is /api/auth */
router.post("/register",authController.userRegisterController)
router.post("/login",authController.userLoginController )
router.get("/", (req,res)=>{
   
    res.send("Accounts route working")
    console.log("account is working ")
})

module.exports = router