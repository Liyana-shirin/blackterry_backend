const mongoose = require ("mongoose");

const userSchema = new mongoose.Schema({
    name:{
        type:String , required:[true,"Name is required"]
    },
    email:{
        type:String,
        unique: true,
        sparse:true,
        match:[ /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please enter a valid email address"]

},
password:{
    type:String,
   

},

phone:{
    type:Number,
    unique:true,
    default:null,
    required:true,
    match:[ /^\+?[1-9]\d{1,14}$/,
            "Please enter a valid phone number"],
},
role:{
    type:String,
    default:'user',
},
});
const User = mongoose.model("User",userSchema);

module.exports = User;

