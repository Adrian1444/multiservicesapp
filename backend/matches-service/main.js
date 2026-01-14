const express = require('express')
const app = express()
const port = 80
const mongoose = require('mongoose');
const {Match, Ticket, User} = require("../utils/database-utils");

mongoose.connect(process.env.DATABASE_URL);

app.use(express.json())

app.get('/matches', (req, res) => {
    res.send('matches-service')
})

app.get('/matches/matches', async (req, res) => {
    console.log("Fetching all matches");
    try {
        const matches = await Match.find(undefined, undefined, undefined);
        res.send(matches);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

app.get(`/matches/matches/:matchId`, async (req, res) => {
    console.log(`Fetching match ${req.params.matchId}`);
    try {
        const match = await Match.findOne({_id: req.params.matchId});
        res.send(match);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

app.get("/matches/my", async (req, res) => {
    console.log("[MATCHES] Fetching matches for current user");

    try {

        // Find tickets owned by this user
        const tickets = await Ticket.find({ buyerId: "696413a0b876b8cb80831427"});

        if (tickets.length === 0) {
            console.log("[MATCHES] No tickets found for user");
            return res.json([]);
        }

        // Extract match IDs
        const matchIds = tickets.map(t => t.matchId);

        // Find matches
        const matches = await Match.find({ _id: { $in: matchIds } });

        console.log(`[MATCHES] User owns ${matches.length} matches`);
        res.json(matches);

    } catch (err) {
        console.error("[MATCHES] Failed to fetch user matches:", err);
        res.status(500).json([]);
    }
});

app.get("/matches/my-money", async (req, res) => {
    const user = await User.findById("696413a0b876b8cb80831427").select("money");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ userId: user._id, money: user.money });
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
