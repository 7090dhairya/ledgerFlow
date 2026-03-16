const express = require("express")
const cookieParser = require("cookie-parser")

const app = express()

app.use(express.json())
app.use(cookieParser())

console.log("APP FILE LOADED")
app.get("/test", (req,res)=>{
   res.send("test working")
})

const transactionRoutes = require("./routes/transaction.routes")


const authRouter = require("./routes/auth.routes")
const accountRouter = require("./routes/account.routes")

app.use("/api/auth", authRouter)
app.use("/api/accounts", accountRouter)
app.use("/api/transactions",transactionRoutes)

module.exports = app