
# AltCoinTrader Customer Support Chatbot

A customer-support chatbot built with a PHP frontend and Go backend.

## Architecture

- PHP frontend: chat interface, sessions and CSRF protection.
- Go backend: chatbot API and approved support knowledge.
- Groq: AI response provider.
- Approved knowledge: `backend/knowledge/altcointrader.txt`.

## Deployment

The application is designed to run as two Docker-based web services:

1. PHP frontend.
2. Go backend.

Configure the following environment variables in the hosting dashboard.

### Go backend

- `GROQ_API_KEY`
- `GROQ_MODEL`
- `GO_SHARED_SECRET`
- `PORT`

### PHP frontend

- `GO_API_URL`
- `GO_SHARED_SECRET`

The `GO_SHARED_SECRET` value must be identical in both services.

Never commit API keys, shared secrets, or `.env` files to source control.

## Local development

Run the Go backend from the backend directory:

```powershell
cd backend
go run .
```

Run the PHP frontend from the project root:

```powershell
php -S localhost:8000 -t frontend
```

Open `http://localhost:8000` in your browser.

## Support knowledge

The chatbot must use the approved AltCoinTrader support information supplied in:

`backend/knowledge/altcointrader.txt`

It should not invent company policies, fees, processing times or other support information.
