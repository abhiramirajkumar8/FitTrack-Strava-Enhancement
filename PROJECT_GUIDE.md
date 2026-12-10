# FitTrack — Practical Demo Guide

## Four main pages

| Page | What it does | Who can use it |
|---|---|---|
| Overview | Displays route totals, average safety score, average distance, feature highlights and recommended routes. | Everyone |
| Find Routes | Searches routes and filters by activity, difficulty and maximum distance; supports sorting. | Everyone |
| Saved Routes | Shows the signed-in user's saved routes. | Signed-in users |
| Admin Panel | Creates, edits and deletes route catalogue records. | Administrators only |

Supporting screens: Route Details and Sign In/Register.

## Three important features to demonstrate

### 1. Smart route discovery

The user searches by route/place and filters by Running, Walking or Cycling, difficulty and distance. Results can be sorted by safety rating, distance or estimated duration. This demonstrates React state, event handling, reusable route cards and Axios GET requests.

### 2. Community safety and comfort feedback

A signed-in user opens a route, selects safety and comfort scores from 1 to 5, optionally adds a comment and submits the form. The Express API validates the input, stores one rating per user per route and recalculates the route's average scores. These are community/demo scores, not real-time safety checks.

### 3. User favourites and admin CRUD

Normal users can add/remove favourites. Administrators get a separate Admin Panel to create, update and delete routes. The backend checks the JWT and looks up the user's role from MongoDB before allowing admin operations; hiding the admin link in React is not the security control by itself.

## Simple architecture explanation

1. **Presentation layer — React:** pages, forms, filters, navigation and state.
2. **Application layer — Node.js + Express:** REST API endpoints, validation, JWT authentication, role checks and business logic.
3. **Data layer — MongoDB:** User, Route, Favourite and Rating collections accessed through Mongoose.

The frontend sends HTTP requests through Axios. Express reads/writes MongoDB and returns JSON responses. React updates the page using the returned data.

## Suggested practical demo order

1. Open Overview and explain the summary cards and three feature highlights.
2. Open Find Routes; search for a route and change activity/difficulty/distance filters.
3. Open a route card and explain distance, difficulty, community scores and feedback form.
4. Register a normal user; save a route and open Saved Routes.
5. Sign out; sign in with the admin account created using `npm run create-admin`.
6. Open Admin Panel; add a route, edit it, then demonstrate delete only on a disposable demo record.

## Important demo credentials note

Do not hardcode or publish passwords in source files, screenshots or GitHub. Use your own credentials in a local `.env` file or Render environment settings. Public registration creates only normal users.
