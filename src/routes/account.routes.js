const express = require("express")

const { authmiddleware } = require("../middleware/auth.middleware")
const { createAccountController } = require("../controller/account.controller")

const router = express.Router()

router.post("/", authmiddleware, createAccountController)

module.exports = router