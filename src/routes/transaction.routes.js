const {Router} = require("express")
const authmiddleware = require("../middleware/auth.middleware")
const transactionController = require("../controller/transaction.controller")
const transactionRoutes = Router()




transactionRoutes.post("/system/intitial-funds",authmiddleware.authmiddleware,)
transactionRoutes.post("/",authmiddleware.authSystemUserMiddleware,transactionController.createTransaction,transactionController.createInitialFundsTransaction)




module.exports= transactionRoutes