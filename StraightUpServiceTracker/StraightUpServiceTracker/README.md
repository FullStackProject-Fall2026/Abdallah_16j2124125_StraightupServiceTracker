# Straight Up Service Tracker

A web app that helps car owners keep every vehicle's service history in one place, see which maintenance is due next, and find workshops nearby.

Built for the CSSE4103 – Full Stack Web Development course at the University of Technology and Applied Sciences, Muscat, Fall 2026.

## Features

- **Accounts:** sign up, log in and edit your profile
- **Garage:** add, edit and delete your vehicles, and see what each one needs next
- **Service history:** log, edit, delete and filter services, with date, mileage, cost and notes
- **Service schedule:** upcoming services are worked out from time and mileage intervals, and marked "On track", "Due soon" or "Overdue"
- **Reminders:** set your own next service date, shown inside the app
- **Workshops:** find car workshops near your location on a map
- **Admin dashboard:** view totals, enable or disable users, and manage service types and intervals

## Technologies

| Part | Built with |
|---|---|
| Client | React, Vite, Redux Toolkit, React Router, Reactstrap, Formik, Yup |
| Server | Node.js, Express, Mongoose, bcrypt |
| Database | MongoDB |
| Tests | Vitest, React Testing Library |
| External services | OpenStreetMap (workshop search), Google Maps (map), Cloudinary (photo uploads) |

## Getting started

You need [Node.js](https://nodejs.org) (version 24.15 or newer) and a MongoDB database, such as a free MongoDB Atlas cluster.

### 1. Set up the server

Create a file called `.env` in the `server` folder:

```
CONSTR=your MongoDB connection string
ADMIN_EMAIL=email for the admin account
ADMIN_PASSWORD=password for the admin account
```

Then install and start it:

```
cd server
npm install
npm run dev
```

The server runs on port 3003. The first time it starts, it creates the admin account and the default service types.

### 2. Start the client

In a second terminal:

```
cd client
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173.

If you change the server's port, update the address in `client/src/api.js` too.

## Running the tests

```
cd client
npm test
```

The tests cover the login and sign up forms.

## Project structure

```
client/
  src/components/    Pages and shared components
  src/features/      Redux slices and server requests
  src/hooks/         Shared data loading
  src/utils/         Date, km and cost formatting
  src/validations/   Form validation rules
server/
  index.js           Express server, API routes, validation and schedule calculations
  models/            MongoDB models
```

## Known limitations

- Refreshing the page logs you out.
- Reminders only appear inside the app. No emails or notifications are sent.
- The server does not use login tokens, so this version is not ready for real users' data.

## Team

- Abdullah Al Farsi
- Aasim Al Busaidi
