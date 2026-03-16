let mongoose = require("mongoose")
const bcrypt = require("bcryptjs")


let userSchema = new mongoose.Schema({
    email:{

        type:String,
        required:[true,"email is required for the user"],
        trim : true,
        lowercase:true,
         match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"]
    },
    name:{
        type:String,
        required:[true,"name is required for the user "],
    },
    password:{
        type:String,
        required:[true,"password is required"],
        minlength:[6,"minimun 6 charecters are required"],
        select: false,

    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    }

    
},{
    timestamps:true
})

userSchema.pre("save",async function(next){

    if(!this.isModified("password")){
        return 
    }
    const hash = await bcrypt.hash(this.password,10)
    this.password = hash
    
})

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password,this.password)
}

const userModel = mongoose.model("user",userSchema)
module.exports = userModel