import amqp from "amqplib";

async function start() {
  try {
    const connection = await amqp.connect("amqp://rabbitmq");
    const channel = await connection.createChannel();

    await channel.assertQueue("task_created");
    console.log("Notification service listening to RabbitMQ...");

    channel.consume("task_created", (msg) => {
      if (!msg) return;
      const data = JSON.parse(msg.content.toString());
      console.log("🔔 Notification Received:", data);
      channel.ack(msg);
    });
  } catch (error) {
    console.error("RabbitMQ connection error:", error.message);
  }
}

start();
