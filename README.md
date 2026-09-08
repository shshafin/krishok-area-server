# Krishok Area — API Server

TypeScript Express backend for Krishok Area: auth, community posts, crops and market data, products, gallery/video, notifications, and real-time helpers via Socket.IO — persisted with MongoDB.

| | |
| --- | --- |
| **Client repo** | [krishok-area-client](https://github.com/shshafin/krishok-area-client) |
| **Portfolio** | [shafinsadnan.com](https://shafinsadnan.com) |

---

## What this repo is

The API layer for a farmer community / agri-market product. Domain modules live under `src/app/modules`, with shared middleware, cron helpers, and socket support under `src/app`.

## Core modules

- Auth and users
- Posts and notifications
- Crops, crop details, and market-oriented modules (e.g. BazarDor / BizBazar)
- Products
- Gallery and video
- Company-related routes
- Upload helpers (multer / Cloudinary integration present in dependencies)

## Tech stack

- **Node.js** + **TypeScript**
- **Express**
- **MongoDB** / Mongoose
- **Socket.IO**
- JWT + bcrypt auth patterns
- Zod validation helpers
- Dotenv-based configuration

## Run locally

Prerequisites: Node.js and a MongoDB instance.

```bash
git clone https://github.com/shshafin/krishok-area-server.git
cd krishok-area-server
npm install
```

Create a `.env` with placeholders only in docs — typical keys include port, MongoDB URI, JWT secret, and any cloud upload credentials your local setup needs. **Do not commit secrets.**

```bash
npm run start:dev
```

Production-style run:

```bash
npm run build
npm start
```

Default local URL is usually `http://localhost:5000` (or the `PORT` you set).

## Related

- Frontend: https://github.com/shshafin/krishok-area-client
- Portfolio: https://shafinsadnan.com
