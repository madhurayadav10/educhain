# Blockchain-Based Secure Document Sharing System

A final year mini project for secure document sharing using blockchain technology.

## 📋 Project Overview

This system allows users to:
- Upload documents securely
- Generate SHA-256 cryptographic hashes
- Store hashes on the blockchain
- Share documents via secure links
- Verify document authenticity using blockchain

## 🏗️ System Architecture

```
┌─────────────────────────────────────┐
│     Frontend (React.js)             │
│  - Login/Register                   │
│  - Upload Documents                 │
│  - Share & Verify                   │
└──────────────┬──────────────────────┘
               │ REST API
               ▼
┌─────────────────────────────────────┐
│     Backend (Node.js + Express)     │
│  - Auth APIs                        │
│  - Document APIs                  │
│  - Blockchain Service             │
└──────────────┬──────────────────────┘
               │
    ┌──────────┼──────────┐
    ▼          ▼          ▼
┌────────┐ ┌──────┐ ┌──────────┐
│MongoDB │ │ IPFS │ │Blockchain│
└────────┘ └──────┘ └──────────┘
```

## 📁 Project Structure

```
educhain-ai/
├── backend/                    # Node.js Backend
│   ├── config/                 # Configuration
│   ├── middleware/            # Express middleware
│   ├── models/               # MongoDB schemas
│   ├── routes/               # API routes
│   │   ├── auth.js           # Login/Register
│   │   ├── documents.js    # Document CRUD
│   │   └── share.js         # Share links
│   ├── services/             # Business logic
│   │   ├── documentHashService.js  # SHA-256
│   │   └── blockchainService.js    # Blockchain
│   ├── uploads/             # File storage
│   └── server.js            # Entry point
│
├── educhain-frontend/       # React Frontend
│   ├── public/
│   └── src/
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Verify.js
│       │   └── student/
│       │       ├── Dashboard.js
│       │       ├── Upload.js
│       │       ├── Documents.js
│       │       └── Share.js
│       └── utils/
│           └── web3.js      # MetaMask utility
│
├── smart-contracts/         # Solidity Contracts
│   └── contracts/
│       └── DocumentStorage.sol
│
├── DOCUMENTATION.md         # Project documentation
└── README.md               # This file
```

## 🚀 Getting Started

### Prerequisites

1. **Node.js** (v14 or higher)
2. **MongoDB** (v4 or higher)
3. **npm** or **yarn**

### Installation

#### 1. Install Backend Dependencies
```bash
cd educhain-ai/backend
npm install
```

#### 2. Install Frontend Dependencies
```bash
cd educhain-ai/educhain-frontend
npm install
```

### Configuration

Create a `.env` file in the `backend` folder:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/educhain
JWT_SECRET=your-secret-key-here
```

### Running the Project

#### Start MongoDB
```bash
# Windows
mongod

# Linux/Mac
mongod --dbpath /data/db
```

#### Start Backend
```bash
cd educhain-ai/backend
npm start
```

Backend runs at: http://localhost:5000

#### Start Frontend
```bash
cd educhain-ai/educhain-frontend
npm start
```

Frontend runs at: http://localhost:3000

## 📖 User Flows

### 1. Register & Login
1. Open http://localhost:3000
2. Select role (Student)
3. Click "Sign Up"
4. Fill form and register
5. Login with credentials

### 2. Upload Document
1. Go to Dashboard
2. Click "Upload Document"
3. Enter document name
4. Select file (PDF/JPG/PNG)
5. Click "Upload & Generate Hash"
6. Hash is generated and stored

### 3. Share Document
1. Go to "My Documents"
2. Click share button on document
3. Set expiry date
4. Click "Generate Share Link"
5. Copy the link

### 4. Verify Document
1. Open share link OR go to /verify
2. Document loads with hash
3. Verification happens automatically
4. View document details and hash

## 🔐 Security Features

- **SHA-256 Hashing**: Each document gets a unique hash
- **Blockchain Storage**: Hashes stored on blockchain
- **JWT Authentication**: Secure login sessions
- **Share Links**: Unique, expiring share IDs
- **Verification**: Anyone can verify document authenticity

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents` - Get all documents
- `GET /api/documents/:id` - Get single document
- `DELETE /api/documents/:id` - Delete document
- `POST /api/documents/verify` - Verify by hash

### Sharing
- `POST /api/share/create` - Create share link
- `GET /api/share/:shareId` - Get shared document
- `PUT /api/share/revoke/:id` - Revoke share link

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Blockchain | Ethereum (Simulated) |
| Smart Contract | Solidity |

## 📄 Documentation

See `DOCUMENTATION.md` for:
- Complete project synopsis
- System architecture
- Module descriptions
- Technology explanations
- Advantages & limitations
- Future scope

## 🤝 Contributing

This is a final year mini project. Feel free to fork and enhance!

## � LICENSE

MIT License
