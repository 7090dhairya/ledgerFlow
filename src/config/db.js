let mongoose = require("mongoose")




function connecttoDB(){
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("connected to the database")
    })
    .catch((err)=>{
        console.log("cannot connect to the database")
        console.log(err)
    })
    
   

}


module.exports = connecttoDB