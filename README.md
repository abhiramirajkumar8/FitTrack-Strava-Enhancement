# FitTrack — Smart Route Safety & Comfort Finder

A Strava-inspired full-stack web application built for a Full Stack Development practical project. FitTrack helps users discover running, walking and cycling routes using distance, difficulty and community-informed comfort/safety scores.

## Main application pages

1. **Overview** (`/`) — dashboard statistics, featured routes and the three key product features.
2. **Find Routes** (`/routes`) — search, activity/difficulty/distance filters and sorting.
3. **Saved Routes** (`/favourites`) — each signed-in user's private favourite-route collection.
4. **Admin Panel** (`/admin`) — visible to administrators only; create, edit and delete route records.

Route Details (`/routes/:id`) and Sign In/Register (`/login`, `/register`) are supporting flows.

## Three key features

- **Smart route discovery:** search and filter the route catalogue by activity, difficulty and maximum distance; sort by safety, distance or duration.
- **Community confidence signals:** signed-in users can submit safety and comfort ratings with an optional comment. Scores are community feedback, not verified or live safety data.
- **Personalisation and administration:** users save favourites; administrators maintain the route catalogue through role-protected CRUD operations.

## Technology stack

- Frontend: React 18, Vite, React Router, Axios, Recharts, Lucide React.
- Backend: Node.js, Express 4, JWT authentication, bcrypt password hashing.
- Database: MongoDB with Mongoose models for users, routes, favourites and ratings.
- Deployment: Render Blueprint for the API web service and static frontend. MongoDB Atlas provides the hosted database.

## Requirements

- Node.js 20 or later (Node 22 LTS recommended)
- npm
- MongoDB running locally for development, or a MongoDB Atlas connection string

## Run locally on macOS

### 1. Backend terminal

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

The backend uses port **5001** by default. Check `http://localhost:5001/api/health` — it should return `{"status":"ok","app":"FitTrack API"}`.

### 2. Frontend terminal (keep the backend running)

Open a second terminal at the project root:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

If port 5001 is already occupied, change `PORT` in `backend/.env` and update `VITE_API_URL` in `frontend/.env` to the same port, followed by `/api`. Restart both servers after changing the values.

### 3. Create an administrator account

Edit `backend/.env` and set your own values:

```env
ADMIN_NAME=FitTrack Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Use-A-Strong-Password-Here
```

From the `backend` folder, run:

```bash
npm run create-admin
```

Then use the regular **Sign in** page with that email and password. New public registrations always receive the `user` role; the browser cannot choose or grant itself the `admin` role. Only the administrator can create, edit or delete routes through the API.

## Seed data

`npm run seed` inserts the six demonstration routes if they do not already exist. It is safe to run again: it does not delete existing routes, users, favourites or feedback.

## Deployment — Render hosting

This project is configured for **Render hosting** (not GitHub Pages). The `render.yaml` Blueprint describes two Render services:

- `fittrack-api`: Node/Express backend.
- `fittrack-web`: static React frontend.

MongoDB Atlas is still required as the hosted database; Render does not provide MongoDB itself.

1. Create a free MongoDB Atlas cluster and database user. Add the connection string as `MONGO_URI` in the Render backend service. Replace the password placeholder in the connection string and URL-encode special characters in the password.
2. Push this complete project folder to a GitHub repository. Do not upload `.env` files or `node_modules`.
3. In Render, choose **New → Blueprint**, connect the GitHub repository and deploy using `render.yaml`.
4. When prompted, provide `MONGO_URI`. Render generates `JWT_SECRET`. The frontend API URL and backend allowed frontend origin are configured for the service names in `render.yaml`.
5. If you change either Render service name, update the corresponding URLs in `render.yaml`.
6. After deployment, open the backend URL plus `/api/health` and confirm it reports `status: ok`. Then open the frontend URL.
7. Create the production admin account from the backend service's Render Shell. Set `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the service environment first, then run `npm run create-admin` in the backend service shell.

Render free web services may sleep when idle, so the first API request after inactivity can take longer. The free-tier availability and limits are controlled by Render and MongoDB Atlas.

## Push to GitHub (from the project root)

```bash
git init
git add .
git commit -m "Build FitTrack full-stack route discovery app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/FitTrack-Strava-Enhancement.git
git push -u origin main
```

If the repository already has a remote, check it with `git remote -v` before adding another one.

## API overview

- `POST /api/auth/register` — create a normal user account.
- `POST /api/auth/login` — sign in.
- `GET /api/auth/me` — validate the current session.
- `GET /api/routes` and `GET /api/routes/:id` — browse route records.
- `POST /api/routes`, `PUT /api/routes/:id`, `DELETE /api/routes/:id` — administrator-only route CRUD.
- `POST /api/routes/:id/ratings` — authenticated community feedback.
- `GET /api/favourites`, `POST /api/favourites/:routeId`, `DELETE /api/favourites/:routeId` — private favourites.
- `GET /api/analytics/summary` — dashboard summary.
- `GET /api/health` — deployment health check.

## Project limitations to state honestly

- Route illustrations are conceptual SVG graphics, not live maps or turn-by-turn navigation.
- The app does not collect GPS, traffic, road-closure or real-time hazard information.
- Safety and comfort ratings are user-submitted/demo values and must not be treated as a guarantee of safety.
- The weekly activity chart on the Overview page is illustrative sample data, not a user's tracked workout history.

## Security notes

- Keep `.env` files private. They are excluded by `.gitignore`.
- Use a unique, long `JWT_SECRET` in production. Render's Blueprint generates one.
- Public registration always assigns the `user` role. Admin privileges are granted only by the server-side admin setup script.
- Route create/update/delete endpoints enforce both authentication and the admin role on the backend.
