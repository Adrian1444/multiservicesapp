import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Match } from "./Types.tsx";
import { useAuth } from "./AuthContext.tsx";

const MatchDetailsPage = () => {
    const { matchId } = useParams();
    const [match, setMatch] = useState<Match | null>(null);
    const [loading, setLoading] = useState(true);
    const [isBuying, setIsBuying] = useState(false);
    const [purchased, setPurchased] = useState(false);

    const auth = useAuth();

    useEffect(() => {
        fetch(`/matches/matches/${matchId}`)
            .then(res => {
                if (!res.ok) throw new Error("Failed to load match details");
                return res.json();
            })
            .then(setMatch)
            .catch(() => alert("Match details could not be loaded."))
            .finally(() => setLoading(false));
    }, [matchId]);

    if (loading) return <p>Loading match details...</p>;
    if (!match) return <p>Match not found.</p>;

    const onBuyTicket = () => {
        if (isBuying || purchased) return;

        setIsBuying(true);

        fetch(`http://localhost/tickets/${matchId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: auth.token }),
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to buy ticket");
                alert("Ticket purchased successfully! Wait for an email with the details.");
                setPurchased(true); // permanently disable
            })
            .catch(() => {
                alert("An error occurred while purchasing the ticket.");
            })
            .finally(() => {
                setIsBuying(false);
            });
    };

    return (
        <div className="card">
            <h2>{match.homeTeam} - {match.awayTeam}</h2>
            <p>Location: {match.location}</p>
            <p>Price: {match.price}</p>

            <button
                onClick={onBuyTicket}
                disabled={isBuying || purchased}
            >
                {purchased ? "Ticket Purchased" : isBuying ? "Processing..." : "Buy Ticket"}
            </button>
        </div>
    );
};

export default MatchDetailsPage;
