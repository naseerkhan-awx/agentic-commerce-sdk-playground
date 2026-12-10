# Run the playground locally

Use Node.js 22.12 or later and npm.

The chat only works for a merchant that is already onboarded to the Agentic Commerce Suite in the sandbox environment. Without that onboarding the SDK still loads, but the session token and chat requests fail. Ask your Airwallex account manager to enable agentic commerce on your sandbox account.

## Get sandbox credentials

1. Sign in to the [Airwallex sandbox web app](https://www.sandbox.airwallex.com/app/). In account settings, open **Developer**, then **API keys**.
2. Click **New scoped API key** and give it a name.
3. Under **Account-level permissions**, select your sandbox account. Under **Payment Acceptance**, find **Customs Declarations** and enable **Read** only. Leave all other permissions off.
4. Click **Create**. Copy the API key and the Client ID for that key. The web app shows the API key only once.

## Start the app

From the project root, run:

```sh
npm install
cp backend/.env.example backend/.env
```

In `backend/.env`, set `AIRWALLEX_API_KEY` and `AIRWALLEX_CLIENT_ID` to the values you copied. Leave `AIRWALLEX_ENV` set to `sandbox`. Do not commit `backend/.env`.

```sh
npm run dev
```

Open <http://localhost:5173> to use the chat. The same command starts the backend on port `3000`.
