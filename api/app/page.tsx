import React from 'react';

export default function HomePage() {
  return (
    <main style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
      <h1>✦ Timetable Scanner API</h1>
      <p style={{ color: '#6B6258' }}>
        Service backend d'extraction et de gestion des emplois du temps universitaires.
      </p>
      <div
        style={{
          marginTop: '2rem',
          padding: '1rem',
          backgroundColor: '#FFF1E6',
          borderRadius: '12px',
          color: '#CC4A0E',
          fontWeight: 'bold',
        }}
      >
        API Status: Opérationnelle (Postgres + Gemini Flash Vision)
      </div>
    </main>
  );
}
