import { useEffect, useState } from "react";
import "./App.css";

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("https://randomuser.me/api/?results=10");
        if (!res.ok) throw new Error(`Hálózati hiba: ${res.status}`);
        const data = await res.json();
        // Minden user object-hez hozzárendelünk egy votes mezőt (kezdőérték 0)
        const usersWithVotes = data.results.map((u) => ({
          id: u.login?.uuid ?? `${u.email}-${Math.random()}`,
          name: `${u.name.title} ${u.name.first} ${u.name.last}`,
          img: u.picture?.large ?? u.picture?.medium ?? u.picture?.thumbnail,
          raw: u,
          votes: 0,
        }));
        setUsers(usersWithVotes);
      } catch (err) {
        setError(err.message || "Ismeretlen hiba");
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  function changeVote(id, delta) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, votes: u.votes + delta } : u))
    );
  }

  if (loading) {
    return (
      <div className="app-root">
        <h2>Betöltés…</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-root">
        <h2>Hiba: {error}</h2>
      </div>
    );
  }

  return (
    <div className="app-root">
      <h1>Felhasználók — Szavazás</h1>
      <div className="cards-grid">
        {users.map((user) => (
          <div className="card" key={user.id}>
            <img className="avatar" src={user.img} alt={user.name} />
            <div className="card-body">
              <div className="name">{user.name}</div>
              <div className="votes">Szavazat: <strong>{user.votes}</strong></div>
            </div>

            <div className="card-actions">
              <button
                className="btn btn-like"
                aria-label={`Like ${user.name}`}
                onClick={() => changeVote(user.id, 1)}
              >
                👍 Like
              </button>
              <button
                className="btn btn-dislike"
                aria-label={`Dislike ${user.name}`}
                onClick={() => changeVote(user.id, -1)}
              >
                👎 Dislike
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
