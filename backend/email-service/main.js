import amqp from "amqplib/callback_api.js";

amqp.connect(process.env.RABBITMQ_CONNECT, function(error0, connection) {
    if (error0) {
        throw error0;
    }
    connection.createChannel(function(error1, channel) {
        if (error1) {
            throw error1;
        }
        var queue = 'emails';

        channel.assertQueue(queue, {
            durable: false
        });

        console.log("Waiting for email jobs sent through RABBIT MQ...");
        channel.consume(queue, function(msg) {
            const message = JSON.parse(msg.content.toString());
            console.log("Found match information sent thorugh RABBIT MQ");
            console.log("Sending email with following info: email: %s, match: %s - %s, location: %s, date: %s, price: %s", message.email, message.homeTeam, message.awayTeam, message.location, message.date, message.price);
        }, {
            noAck: true
        });
    });
});

