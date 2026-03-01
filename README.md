# Ela Chittu — Backend API

ஏலச் சீட்டு — Chit fund management API with Node.js, Express, and MongoDB.

## Tech Stack

- Node.js, Express 4
- MongoDB, Mongoose
- JWT auth, bcrypt

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login (phone, password) |

### Super Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/super/admins` | List admins |
| POST | `/api/super/create-admin` | Create admin |
| PATCH | `/api/super/toggle-status/:id` | Toggle admin status |

### Groups
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/groups/create` | Create group |
| GET | `/api/groups/my-groups` | List groups |
| GET | `/api/groups/group-details/:id` | Group details |
| GET | `/api/groups/:id/members` | Group members |
| PATCH | `/api/groups/:id` | Update group |
| DELETE | `/api/groups/:id` | Delete group |
| POST | `/api/groups/assign-member` | Assign member to slot |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/create-member` | Create member |
| POST | `/api/admin/map-to-group` | Map member to group |
| GET | `/api/admin/all-members/:adminId` | List members |
| PATCH | `/api/admin/members/:id` | Update member |
| DELETE | `/api/admin/members/:id` | Delete member |

### Auctions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auctions/entry` | Record auction |
| GET | `/api/auctions/group/:groupId` | Auction history |
| PATCH | `/api/auctions/:id` | Update auction |
| DELETE | `/api/auctions/:id` | Delete auction |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members/my-groups` | My groups |
| GET | `/api/members/my-payments` | My payment history |

## Quick Start

```bash
npm install
cp .env.example .env
# Set DB_URI and JWT_SECRET
npm run dev
```

Runs at `http://localhost:3001`

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start server |
| `npm run dev` | Start with nodemon |
| `npm test` | Run tests |

## Environment

| Variable | Description |
|----------|-------------|
| `DB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `PORT` | Server port (default 3001) |
