# Logic Rush

<img width="1855" height="1021" alt="logicrush" src="https://github.com/user-attachments/assets/cc6f4e7e-263a-4e35-9627-26881d40a63c" />


**Logic Rush** is an immersive pixel-art retro grid coding puzzle adventure built with Next.js, TypeScript, Tailwind CSS, Zustand, and MongoDB. Solve logic challenges by writing code, build custom levels, and compete on community leaderboards.

## Features

- **Grid Coding Puzzles**: Navigate levels and solve challenges using JavaScript logic.
- **Custom Level Builder**: Create, test, and share your own levels with the community.
- **Community Levels & Leaderboards**: Play, like, and compete on user-created levels.
- **User Profiles & Progress**: Secure PIN/password authentication with saved progress and stats.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: TypeScript & React
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Database**: MongoDB

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- A running MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### Local Setup

1. **Fork and clone the repository**

   ```bash
   git clone https://github.com/silentkiller/logic_rush.git
   cd logic_rush
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your local values:

   ```bash
   cp .env.example .env
   ```

   Required variables:
   - `MONGODB_URI`: Your MongoDB connection string
   - `MONGODB_DB`: Database name (e.g., `logic_rush`)
   - `LOGIN_KEY`: Session cookie/key name
   - `ENCRYPTION_KEY`: Secret key used for signing/encryption
   - `NEXT_PUBLIC_APP_URL`: Base URL (e.g., `http://localhost:3000`)

4. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` — Start the development server
- `npm run build` — Build for production
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before submitting a pull request.

## Security

If you discover a security vulnerability, please see [SECURITY.md](SECURITY.md) for how to report it responsibly.

## License

This project is licensed under the [MIT License](LICENSE).
