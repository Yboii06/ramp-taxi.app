import { useState } from "react";

// Demo-User mit Rollen
const DEMO_USERS = [
  { id: "ramp1", name: "Ramp Angestellter 1", role: "ramp" },
  { id: "driver1", name: "Fahrer 1", role: "driver" },
  { id: "driver2", name: "Fahrer 2", role: "driver" },
  { id: "disp1", name: "Disponent", role: "dispatcher" },
  { id: "power1", name: "Poweruser", role: "poweruser" },
];

const TERMINALS = ["Terminal A", "Terminal B", "Terminal C"];
const DESTINATIONS = ["Gate E23", "Gate E45", "Gate D10", "Busparkplatz"];

// einfache ID-Zählvariable für neue Fahrten
let rideIdCounter = 1;

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [rides, setRides] = useState([]);
  const [drivers, setDrivers] = useState(
    DEMO_USERS.filter((u) => u.role === "driver").map((d) => ({
      id: d.id,
      name: d.name,
      status: "available", // "available" | "on_ride"
    }))
  );

  const handleLogout = () => setCurrentUser(null);

  // Ramp: neue Fahrt anlegen
  const handleCreateRide = (from, to) => {
    const eta = Math.floor(Math.random() * 8) + 3; // 3–10 Minuten
    const newRide = {
      id: rideIdCounter++,
      from,
      to,
      etaMinutes: eta,
      status: "open", // "open" | "assigned" | "done"
      assignedDriver: null,
    };
    setRides((prev) => [...prev, newRide]);
  };

  // Fahrer: Fahrt annehmen
  const handleAcceptRide = (rideId) => {
    if (!currentUser || currentUser.role !== "driver") return;

    setRides((prev) =>
      prev.map((r) =>
        r.id === rideId && r.status === "open"
          ? { ...r, status: "assigned", assignedDriver: currentUser.id }
          : r
      )
    );

    setDrivers((prev) =>
      prev.map((d) =>
        d.id === currentUser.id ? { ...d, status: "on_ride" } : d
      )
    );
  };

  // Fahrer: Fahrt abschließen
  const handleCompleteRide = (rideId) => {
    if (!currentUser || currentUser.role !== "driver") return;

    setRides((prev) =>
      prev.map((r) =>
        r.id === rideId && r.assignedDriver === currentUser.id
          ? { ...r, status: "done" }
          : r
      )
    );

    setDrivers((prev) =>
      prev.map((d) =>
        d.id === currentUser.id ? { ...d, status: "available" } : d
      )
    );
  };

  // LOGIN-SCREEN, solange niemand eingeloggt ist
  if (!currentUser) {
    return (
      <div className="app-container">
        <h1 className="app-title">Ramp Shuttle Prototype</h1>
        <p>Wähle einen Demo-User, um die Rolle zu testen:</p>

        <div className="card">
          {DEMO_USERS.map((user) => (
            <button
              key={user.id}
              className="primary-button full-width"
              onClick={() => setCurrentUser(user)}
            >
              {user.name} ({user.role})
            </button>
          ))}
        </div>
      </div>
    );
  }

  // HAUPT-APP mit Header + jeweiligem Rollen-Screen
  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1 className="app-title-small">Ramp Shuttle</h1>
          <p className="subtitle">
            Eingeloggt als <strong>{currentUser.name}</strong> (
            {currentUser.role})
          </p>
        </div>
        <button className="secondary-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {currentUser.role === "ramp" && (
        <RampView onCreateRide={handleCreateRide} />
      )}

      {currentUser.role === "driver" && (
        <DriverView
          rides={rides}
          currentUser={currentUser}
          onAcceptRide={handleAcceptRide}
          onCompleteRide={handleCompleteRide}
        />
      )}

      {(currentUser.role === "dispatcher" ||
        currentUser.role === "poweruser") && (
        <DispatcherView rides={rides} drivers={drivers} />
      )}
    </div>
  );
}

// === RAMP VIEW – neue Fahrt anlegen ===
function RampView({ onCreateRide }) {
  const [from, setFrom] = useState(TERMINALS[0]);
  const [to, setTo] = useState(DESTINATIONS[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!from || !to || from === to) return;
    onCreateRide(from, to);
  };

  return (
    <div>
      <h2>Neue Fahrt anlegen</h2>
      <form className="card" onSubmit={handleSubmit}>
        <label>
          Von (Terminal)
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {TERMINALS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>

        <label>
          Nach (Ziel)
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {DESTINATIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>

        <button className="primary-button full-width" type="submit">
          Fahrt anfordern
        </button>
      </form>
    </div>
  );
}

// === DRIVER VIEW – Fahrten annehmen / abschließen ===
function DriverView({ rides, currentUser, onAcceptRide, onCompleteRide }) {
  const openRides = rides
    .filter((r) => r.status === "open")
    .sort((a, b) => a.etaMinutes - b.etaMinutes);

  const myRides = rides.filter(
    (r) => r.assignedDriver === currentUser.id && r.status !== "done"
  );

  return (
    <div>
      <h2>Verfügbare Fahrten</h2>
      {openRides.length === 0 && <p>Keine offenen Fahrten.</p>}

      {openRides.map((r) => (
        <div key={r.id} className="card">
          <p>
            <strong>{r.from}</strong> → <strong>{r.to}</strong>
          </p>
          <p>Geschätzte Wartezeit: {r.etaMinutes} min</p>
          <button
            className="primary-button full-width"
            onClick={() => onAcceptRide(r.id)}
          >
            Fahrt annehmen
          </button>
        </div>
      ))}

      <h2>Meine aktuelle Fahrt</h2>
      {myRides.length === 0 && <p>Keine aktive Fahrt.</p>}

      {myRides.map((r) => (
        <div key={r.id} className="card">
          <p>
            <strong>{r.from}</strong> → <strong>{r.to}</strong>
          </p>
          <p>Status: {r.status}</p>
          <button
            className="primary-button full-width"
            onClick={() => onCompleteRide(r.id)}
          >
            Fahrt abschließen
          </button>
        </div>
      ))}
    </div>
  );
}

// === DISPATCHER / POWERUSER VIEW – Übersicht ===
function DispatcherView({ rides, drivers }) {
  return (
    <div>
      <h2>Fahrtenübersicht</h2>
      {rides.length === 0 && <p>Noch keine Fahrten angelegt.</p>}

      {rides.map((r) => (
        <div key={r.id} className="card">
          <p>
            #{r.id} {r.from} → {r.to}
          </p>
          <p>Status: {r.status}</p>
          <p>
            Fahrer: {r.assignedDriver ? r.assignedDriver : "noch keiner"}
          </p>
          <p>Priorität (ETA): {r.etaMinutes} min</p>
        </div>
      ))}

      <h2>Fahrerstatus</h2>
      {drivers.map((d) => (
        <div key={d.id} className="card small-card">
          <p>
            {d.name} –{" "}
            {d.status === "available" ? "verfügbar" : "unterwegs"}
          </p>
        </div>
      ))}
    </div>
  );
}

export default App;
