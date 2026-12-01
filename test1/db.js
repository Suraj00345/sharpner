const mongoose = require("mongoose");

const connectDB = async()=>{
   let connect = await mongoose.connect("mongodb+srv://surajkumarmanna2000_db_user:Suraj123@cluster0.k6hk3zz.mongodb.net/");
    if(connect){
        console.log("mongoDb Connnected successfully");
    }else{
        console.log("error");
    }
} 

module.exports = connectDB;