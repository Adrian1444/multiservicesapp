import mongoose from "mongoose";
import {Kafka} from "kafkajs";
import amqp from "amqplib/callback_api.js";
import {Match, User} from "../utils/database-utils.js"

//database connection
mongoose.connect(process.env.DATABASE_URL);

//kafka connection
const kafka = new Kafka({
    clientId: "my-app",
    brokers: ["kafka:9092"],
});

async function init() {
    const consumer = kafka.consumer({groupId: "my-app"});
    await consumer.connect();

    console.log("Subscribed to Kafka topic 'invoices'");
    await consumer.subscribe({ topics: ["invoices"], fromBeginning: true });
    amqp.connect(process.env.RABBITMQ_CONNECT,  { frameMax: 0 }, function(error0, connection) {
        if (error0) {
            throw error0;
        }
        connection.createChannel(async function(error1, channel) {
            if (error1) {
                throw error1;
            }
            var queue = 'emails';

            channel.assertQueue(queue, {
                durable: false
            });
            console.log("RabbitMQ queue 'emails' ready");

            await consumer.run({
                eachMessage: async ({ topic, partition, message, heartbeat, pause }) => {
                    console.log("Get ticket price information from the Kafka 'invoice' topic.");
                    console.log("Make ticket payment.");
                    const parsedMessage = JSON.parse(message.value.toString());
                   const user = await User.findOne({_id: parsedMessage.buyerId});
                   const match = await Match.findOne({_id: parsedMessage.matchId});
                   if (!user || !match){
                       console.log("Invalid user or match on the ticket invoice.");
                        return;
                   }

                    const price = match.price;
                    console.log(`[INVOICES] Ticket price is ${price}. Attempting payment for user ${user._id}...`);

                    // ✅ Atomic payment: only subtract if money >= price
                    const updatedUser = await User.findOneAndUpdate(
                        { _id: user._id, money: { $gte: price } },
                        { $inc: { money: -price } },
                        { new: true, select: "money email" }
                    );

                    if (!updatedUser) {
                        console.log(`[INVOICES] Payment failed: not enough money. User=${user._id}, price=${price}, balance=${user.money}`);
                        return;
                    }

                    console.log(`[INVOICES] Payment success. New balance = ${updatedUser.money}`);

                   const payload = {email: user.email, homeTeam: match.homeTeam, awayTeam: match.awayTeam, location: match.location, date: match.date, price: match.price};
                    console.log(
                        `[${topic}]: PART:${partition}:`,
                        JSON.stringify(payload)
                    );
                    channel.sendToQueue(queue, Buffer.from(JSON.stringify(payload)));
                    console.log("Email job with ticket information "+JSON.stringify(payload)+" sent using RabbitMQ");
                },
            });
        });
    });

}

init();
