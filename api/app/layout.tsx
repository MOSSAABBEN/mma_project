import React from 'react';

export const metadata = {
  title: 'Timetable Scanner API',
  description: 'Backend API for university timetable scanner',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
        {children}
      </body>
    </html>
  );
}
