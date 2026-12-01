const express = require('express');
const app = express();
const cors = require('cors');
// const sequlize = require("sequelize");

const connectDB = require("./db")

// const dbConnect = sequlize.dbConnect("root","localhost",'testDB',{
  
// })

const port = 3000;

connectDB();

app.use(cors());
app.use(express.json());

app.get('/test',(req,res)=>{
    res.send("server is working properly");
})

app.post('/postData',(req,res)=>{
    let {name} = req.body;
    console.log(name)

})

app.listen(port,()=>{
    console.log("server is listen on port 3000");
})