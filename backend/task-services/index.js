import express from "express"
import mongoose from "mongoose";
import bodyParser from "body-parser";
import amqp from "amqplib";
const app = express();
const PORT = 3002;

app.use(bodyParser.json());

mongoose.connect('mongodb://mongo:27017/tasks')
    .then(()=>console.log("conneted to mongodb"))
    .catch(err=>console.log("mongodb connection error",err));

const TaskSchema = new mongoose.Schema({
    title:String,
    description:String,
    userId:String,
    createAt:{
        type:Date,
        default:Date.now
    }
});

const Task = mongoose.model('Task',TaskSchema);

let channel,connection;

async function connectRabbitMQwithRetry(retries=5,delay=3000) {
    while(retries)
    {
        try {
            connection=await amqp.connect('amqp://rabbitmq');
            channel=await connection.createChannel();
            await channel.assertQueue("task_created");
            console.log("connected to rabbitMq");
            return;
        } catch (error) {
            console.error("RabbitMQ conenction error",error.message);
            retries--;
            console.error("retires again ",retries);

            await new Promise(res=>setTimeout(res,delay));

        }
    }
    
}

app.get('/tasks',async(req ,res)=>{
    const task = await Task.find();
    res.json(task);
})
app.post('/tasks',async(req , res)=>{
    const{title,description,userId}= req.body;
    try {
        const task = new Task({title,description,userId});
        await task.save();
        const message={taskId:task._id, userId,title };
        if(!channel)
        {
            return res.status(503).json({
                message:"rabbitMQ channel not created",
                
            })
        }
        channel.sendToQueue("task_created",Buffer.from(
            JSON.stringify(message)
        ));

        res.status(201).json(task);
        
    } catch (error) {
        console.log("error in saving", error);
        res.status(500).json({
            error:"Internal server error"
        })
    }
})

app.listen(PORT,()=>{
    console.log("task services server running onn ",PORT);
    connectRabbitMQwithRetry();
})
