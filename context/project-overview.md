# Project Overview: Timetable Scanner (working title)

## About the Project
A mobile app for Algerian university students. A student uploads a photo or PDF of their timetable (emploi du temps), the app extracts every session with a vision LLM, lets the student review and fix the result, then saves it. The timetable can be shared with the rest of the class through a QR code or a short code. Each classmate joins, picks their group (G1/G2, section), and sees only their own sessions.

## Core Flow
1. **Onboarding:** language (Arabic / French), sign in.
2. **Import:** pick image or PDF -> upload -> extraction (loading state).
3. **Review & Edit:** list of extracted sessions, fix mistakes (module, type, teacher, room, day, time, group).
4. **Save & Share:** timetable saved online, QR code + short code generated.
5. **Join:** scan QR or enter code -> choose group -> sessions cached on the device.
6. **Daily use:** Today screen, Week screen, session details, reminders before each session.

## Session Shape (core data)
`day`, `group`, `start` ("08:00"), `end` ("09:30"), `module`, `type` (Cours | TD | TP), `teacher` (nullable), `room` (nullable)

## Reference Sample
NTIC timetable, ING4, speciality GL: grid of days x groups (G1/G2) x time slots. Cells contain module, type, teacher and room. Edge cases: "enseignant a designer" (teacher null), rooms like "IT Room", empty cells.

## Target Audience
Students in Algerian universities. UI in Arabic (RTL) and French. Timetable content is mixed Arabic/French.

## Out of Scope (for now)
- Admin dashboard for universities
- Grades, absences, exams module
- Home screen widget (needs a dev build, later)
