const transactionmodel = require("../models/transaction.model")
const ledgermodel = require("../models/ledeger.model")
const accountmodel = require("../models/account.model")
const emailService = require("../services/email.service")
const mongoose = require("mongoose")





async function createTransaction(req,res){
    const{fromAccount,toAccount,amount,idempotencyKey} = req.body

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"fromaccount toaccount amount and idempotency key are required for the transaction to take place"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id :fromAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({message:"invalid fromaccount or to account"})
    }

    const isTransactionAlreadyExists = await transactionmodel.findOne({
        idempotencyKey:idempotencyKey
    })
    
    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "COMPLETED"){
            return res.status(200).json({
                message:"transaction already exists",
                transaction: isTransactionAlreadyExists
            })

        if(isTransactionAlreadyExists.status === "PENDING "){   
            return res.status(200).json({
                message:"trasation is still processing ",
                transaction:isTransactionAlreadyExists

            })
        }

        if(isTransactionAlreadyExists.status === "FAILED "){
            return res.status(500).json({
                message:"transaction processing is failed",
                transaction:isTransactionAlreadyExists

            })

        }

        if(isTransactionAlreadyExists.status === "REVERSED"){
            return res.status(500).json({
                message:"transaction was reversed",
                transaction:isTransactionAlreadyExists

            })
        }



        }
    }

    if (fromUserAccount.status !=="ACTIVE" || toUserAccount.status !== "ACTIVE"){
    return res.status(400).json({
        message:"both from account and to account must be active to process transaction"
    })
}

const balance = await fromUserAccount.getBalance()
if(balance<amount){
    res.status(400).json({message:`insufficient balance . Current balance is ${balance}.Requested amount is ${amount}`})
}

const session = await mongoose.startSession()
session.startTransaction()

let transaction = await transactionmodel.create({
    fromAccount,
    toAccount,
    amount,
    idempotencyKey,
    status:"PENDING"
},{
    session
})
const debitledgerEntry = await ledgerModel.create({
    account:fromAccount,
    amount:amount,
    transaction:transaction._id,
    type:"DEBIT",

},{session})
const creditLedgerEntry = await ledgerModel.create({
    account:toAccount,
    amount:amount,
    type:"CREDIT",


},{session})

transaction.status= "COMPLETED"
await transaction.save({session})

await session.commitTransaction()
session.endSession()


await emailservice.sendTransactionEmail(req.user.email,req.user.name,amount)

return res.status(201).json({message:"transaction was successfull",
    transaction:transaction
})



}


async function createInitialFundsTransaction(req,res){
    const{toAccount,amount,idempotencyKey}= req.body 
    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"toAccount , amount , idempotencyKey are required"
        })

    }
    const toUserAccount = await accountModel.findOne({
        _id: toAccount,

    })

    if(!toUserAccount){
        return res.status(400).json({message:"invalid account"})
         
    }

    const fromUserAccount = await accountModel.findOne({
        
        user: req.user._id
    })
    if(!fromUserAccount){
        return res.status(400).json({message:
        "system user account not found"
        })
    }


    const session = await mongoose.startSession()
    session.startTransaction()
    const transaction = new transactionmodel({
        fromAccount:fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"pending"


    })

    const debitledgerEntry = await ledgermode.create([{
        account :fromUserAccount._id,
        amount: amount,
        transaction:transaction._id,
        type:"DEBIT",

    }],{session})

    const creditLedgerEntry = await ledegerModel.create([{
        amount:toAccount,
        amount:amount,
        transaction:transaction._id,
        type:"credit"
    }],{session})

    transaction.status = "COMPLETED"
    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()
    return res.status(201).json({
        message:"initial funds transaction completed successfully",
        transaction:transaction
    })
}

module.exports = {
    createTransaction,
    createInitialFundsTransaction
}

 