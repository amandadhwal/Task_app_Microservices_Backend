import express from "express"
import mongoose from "mongoose";
import bodyParser from "body-parser";

const app = express();
const PORT = 3001;

app.use(bodyParser.json());

mongoose.connect('mongodb://mongo:27017/users')
    .then(()=>console.log("conneted to mongodb"))
    .catch(err=>console.log("mongodb connection error",err));

const UserSchema = new mongoose.Schema({
    name:String,
    email:String
});

const User = mongoose.model('User',UserSchema);

app.get('/users',async(req ,res)=>{
    const users = await User.find();
    res.json(users);
})
app.post('/users',async(req , res)=>{
    const{name,email}= req.body;
    try {
        const user = new User({name,email});
        await user.save();
        res.status(201).json(user);
        
    } catch (error) {
        console.log("error in saving",err);
        res.status(500).json({
            error:"Internal server error"
        })
    }
})

app.listen(PORT,()=>{
    console.log("User services server running onn ",PORT);
})

