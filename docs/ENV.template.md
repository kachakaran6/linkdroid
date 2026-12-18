# ENV TEMPLATE — Environment and Secret Policy

## MVP status

The planned MVP should not require cloud API keys, database credentials, or user authentication secrets. Prefer zero secrets.

## Local development variables

| Variable | Required? | Purpose | Secret? |
|---|---|---|---|
| `VITE_APP_NAME` | Optional | UI display name | No |
| `VITE_APP_VERSION` | Optional | UI version display | No |
| `RUST_LOG` | Optional | Local native log level | No |

Example local `.env.example` (safe placeholders only):

```dotenv
VITE_APP_NAME=DroidFlow
VITE_APP_VERSION=0.1.0-alpha.1
RUST_LOG=info
```

Do not place real secrets in this file.

## Future secrets — only if approved

| Secret | Purpose | Handling |
|---|---|---|
| Windows code-signing certificate/private key | Sign installer and executable | Store in protected CI secret store; never commit |
| Update signing private key | Sign application updates | Store offline/protected; restrict access |
| Crash reporting DSN | Only if opt-in crash reporting is approved | Treat as sensitive configuration; document data sent |
| Cloud API credentials | Not part of MVP | Require an ADR, privacy review and owner approval |

## Rules
- Never commit `.env`, certificates, private keys, tokens, passwords, or production credentials.
- `.env.template.md` documents names and purpose only.
- Use CI secret storage for release credentials.
- Rotate any secret accidentally committed; deleting it from the latest commit is not sufficient.
- Do not ask users to paste secrets into chat or issue trackers.
