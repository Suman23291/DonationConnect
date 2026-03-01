# DonationConnection Frontend

The user interface for the DonationConnection platform, built with React and Vite.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Key Features

- **Donor Dashboard**: Manage donations, view impact, and receive thank-you notes.
- **NGO Dashboard**: Post needs, manage received donations, and send thank-you notes.
- **Authentication**: OTP-based login for donors and email/password for NGOs.
- **Real-time Map**: Interactive map using Leaflet for locating NGOs.

## Tech Stack

- **React**: Component-based UI library.
- **Vite**: Modern frontend build tool.
- **Axios**: HTTP client for API requests.
- **Leaflet**: Map library for finding NGOs.
- **React Router**: For client-side routing.
