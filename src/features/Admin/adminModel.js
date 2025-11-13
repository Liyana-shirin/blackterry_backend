const mongoose = require ('mongoose')

const adminSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true,"email is required"],
        unique:true,
        match:[ /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please enter a valid email address"],
    },
    username:{
        type:String,
        required:[true,"Username is required"],
        unique:true
    },
    password:{
        type:String,
        required:[true,"password is required"],
        unique:true
    },
    role:{
        type:String,
        enum:['admin','superadmin'],
        default:'admin',
    }
})

 module.exports = mongoose.model("admin",adminSchema);
