# Use Case 3 — MERN with MongoDB

## Features
- Stores tasks in MongoDB
- Displays chart + table in React
- Allows selecting widgets to export
- Backend exports selected widgets to PPT using pptxgenjs

## Setup

### Server
```bash
cd server
cp .env.sample .env
npm install
npm run seed
npm run dev
```

### Client
```bash
cd ../client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.
