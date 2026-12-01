import React from 'react';
import { db, timetables, sessions } from '@/db';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';

export default async function TimetableDeepLinkPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cleanCode = code?.trim().toUpperCase();

  const [timetable] = await db
    .select()
    .from(timetables)
    .where(eq(timetables.code, cleanCode))
    .limit(1);

  if (!timetable) {
    notFound();
  }

  const sessionList = await db
    .select()
    .from(sessions)
    .where(eq(sessions.timetableId, timetable.id));

  const deepLink = `timetable://join?code=${cleanCode}`;

  return (
    <main
      style={{
        maxWidth: 520,
        margin: '2rem auto',
        padding: '2rem',
        borderRadius: '24px',
        backgroundColor: '#FFFFFF',
        border: '1px solid #E8E1D8',
        boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <span
          style={{
            display: 'inline-block',
            padding: '4px 12px',
            backgroundColor: '#FFF1E6',
            color: '#CC4A0E',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: 'bold',
            letterSpacing: '1px',
            marginBottom: '0.5rem',
          }}
        >
          CODE: {cleanCode}
        </span>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1F1B16' }}>
          {timetable.title}
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#6B6258' }}>
          {sessionList.length} séances programmées
        </p>
      </div>

      <a
        href={deepLink}
        style={{
          display: 'block',
          width: '100%',
          padding: '14px',
          textAlign: 'center',
          backgroundColor: '#CC4A0E',
          color: '#FFFFFF',
          borderRadius: '999px',
          fontWeight: 700,
          textDecoration: 'none',
          marginBottom: '1.5rem',
        }}
      >
        Ouvrir dans l'application mobile
      </a>

      <div style={{ borderTop: '1px solid #E8E1D8', paddingTop: '1rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1F1B16', marginBottom: '0.75rem' }}>
          Aperçu des cours
        </h2>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {sessionList.slice(0, 5).map((s) => (
            <li
              key={s.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #F1ECE5',
                fontSize: '0.85rem',
              }}
            >
              <span style={{ fontWeight: 600, color: '#1F1B16' }}>{s.module}</span>
              <span style={{ color: '#6B6258' }}>
                {s.day} • {s.start}-{s.end}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
