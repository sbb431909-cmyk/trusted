# Crypto Wallet Extension

A secure cryptocurrency wallet browser extension with multi-currency support and Supabase backend.

## Features

- Multi-currency support (Bitcoin, Ethereum, USDT, BNB, Solana)
- Secure account management
- Transaction history tracking
- Send/Receive functionality
- Address book
- User authentication with Supabase

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. Load in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Database Setup

The extension uses Supabase for data persistence. The database schema includes:

- `wallets` - User wallet containers
- `accounts` - Individual cryptocurrency accounts
- `transactions` - Transaction history
- `address_book` - Saved addresses

All tables have Row Level Security enabled for data protection.

## Development

Start development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

## Security

- All sensitive data (seed phrases, private keys) are encrypted
- Row Level Security policies ensure users can only access their own data
- Authentication required for all operations
