# DonationConnection

A full-stack web application designed to bridge the gap between donors and NGOs. This platform facilitates efficient donation matching, real-time updates, and automated appreciation.

## Project Structure

The project is organized as a monorepo:

- **[backend/](./backend)**: Node.js/Express server with Sequelize ORM and PostgreSQL.
- **[frontend/](./frontend)**: React + Vite application for the user interface.

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL
- npm or yarn

## Getting Started

### Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Configure your database connection in `.env`.
5. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Configure `VITE_API_URL` (usually `http://localhost:5005/api`).
5. Start the development server:
   ```bash
   npm run dev
   ```

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.
