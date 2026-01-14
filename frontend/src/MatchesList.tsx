import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext.tsx";
import { useNavigate } from "react-router-dom";
import { Match } from "./Types.tsx";

const MatchesList = () => {
    const [allMatches, setAllMatches] = useState<Match[]>([]);
    const [ownedMatches, setOwnedMatches] = useState<Match[]>([]);
    const [money, setMoney] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    const auth = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Fetch ALL matches
        fetch("/matches/matches")
            .then(res => res.json())
            .then(data => setAllMatches(data))
            .catch(() => alert("Failed to load matches"))
            .finally(() => setLoading(false));

        // Fetch OWNED matches
        if (auth.isAuthenticated) {
            fetch("/matches/my")
                .then(res => res.json())
                .then(data => setOwnedMatches(Array.isArray(data) ? data : []))
                .catch(() => setOwnedMatches([]));

            // Fetch MONEY
            fetch("/matches/my-money")
                .then(res => res.json())
                .then(data => setMoney(data.money ?? 0))
                .catch(() => setMoney(0));
        }
    }, [auth.isAuthenticated]);

    if (loading) {
        return <p>Loading matches...</p>;
    }

    return (
        <div className="match-list">

            {/* LOGIN STATUS */}
            {auth.isAuthenticated ? (
                <p className="success-message">✅ You are logged in!</p>
            ) : (
                <div className="auth-message">
                    <p>🔒 Please log in before buying tickets.</p>
                    <button onClick={() => navigate("/login")}>Log in</button>
                </div>
            )}

            {/* MY MONEY SECTION */}
            {auth.isAuthenticated && (
                <div className="my-money">
                    <h2>💰 My money</h2>
                    <p>
                        {money === null ? "Loading..." : `${money} €`}
                    </p>
                </div>
            )}

            {/* OWNED MATCHES SECTION */}
            {auth.isAuthenticated && (
                <>
                    <h2>🎟 Matches with owned tickets</h2>

                    {ownedMatches.length === 0 ? (
                        <p>You don’t own any tickets yet.</p>
                    ) : (
                        ownedMatches.map(match => (
                            <div key={match._id} className="match-item owned">
                                <span>{match.homeTeam} - {match.awayTeam}</span>
                            </div>
                        ))
                    )}
                </>
            )}

            {/* ALL MATCHES SECTION */}
            <h2>📅 All matches</h2>

            {allMatches.map(match => (
                <div key={match._id} className="match-item">
                    <span>{match.homeTeam} - {match.awayTeam}</span>
                    {auth.isAuthenticated && (
                        <button onClick={() => navigate(`/matches/${match._id}`)}>
                            See details
                        </button>
                    )}
                </div>
            ))}
        </div>
    );
};

export default MatchesList;
