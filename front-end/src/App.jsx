import React, { useEffect, useState } from "react";
import PortfolioForm from "./components/PortfolioForm";

const API = "http://localhost:5000";

export default function App() {
  const [profiles, setProfiles] = useState([]);

  const fetchProfiles = async () => {
    try {
      const res = await fetch(`${API}/api/profiles`);
      const data = await res.json();
      setProfiles(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  return (
    <div className="page">
      <header className="header">
        <h1>Student Portfolio</h1>
      </header>

      <main className="container">
        <PortfolioForm onSuccess={() => fetchProfiles()} />

        <section className="profiles">
          {profiles.length === 0 && <p>No profiles yet. Add one above.</p>}

          {profiles.map((p) => (
            <div className="card" key={p.id}>
              <div className="card-left">
                <h3>{p.name}</h3>
                <p>
                  <strong>Roll:</strong> {p.rollNo}
                </p>
                <p>
                  <strong>Email:</strong> {p.email || "—"}
                </p>
                <p>
                  <strong>DOB:</strong> {p.dob || "—"}
                </p>
              </div>
              <div className="card-right">
                {p.photos && p.photos.length > 0 ? (
                  <div className="photos">
                    {p.photos.map((src, i) => (
                      <img
                        key={i}
                        src={`http://localhost:5000${src}`}
                        alt={`photo-${i}`}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="no-photo">No photos</div>
                )}
              </div>
            </div>
          ))}
        </section>
      </main>

      <footer className="footer">
        Student Portfolio
      </footer>
    </div>
  );
}
