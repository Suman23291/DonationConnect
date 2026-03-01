# DonationConnection Backend

This is the backend service for the DonationConnection platform, built with Node.js, Express, and Sequelize.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (use `.env.example` as a template).
3. Run migrations/sync database (if applicable).
4. Start the server:
   ```bash
   npm run dev
   ```

## Tech Stack

- **Node.js & Express**: Web server framework.
- **Sequelize**: Promise-based Node.js ORM for PostgreSQL.
- **PostgreSQL**: Relational database.
- **JWT**: For secure NGO authentication.
- **Bcrypt**: For password hashing.
