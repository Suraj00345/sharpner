const mongoose = require('mongoose');

const data = mongoose.model({
    name:{
        type:String,
    }
})
let data1 = mongoose.Schema("data",data);
module.exports={data1}