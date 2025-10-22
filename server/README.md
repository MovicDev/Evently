# Event Management GraphQL Server

This folder contains an Express + Apollo Server GraphQL backend for an event management system. It uses MongoDB (Mongoose) and JWT authentication. QR codes are generated as data URLs and stored on attendee records.

Environment variables (create a `.env` file in this folder):

- `MONGO_URI` - MongoDB connection string (default: `mongodb://localhost:27017/event-management`)
- `PORT` - port to run the server (default: `4000`)
- `JWT_SECRET` - secret for signing JWTs

Install dependencies and run:

```bash
cd server
npm install
npm run start
```

For development (auto-restarts), install `nodemon` globally or as a dev dependency and run:

```bash
npm run dev
```

GraphQL playground is available at `http://localhost:4000/graphql` when running locally.
