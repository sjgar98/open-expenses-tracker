# Open Expenses Tracker

A self-hosted web app for tracking personal finances: expenses, income, savings and the accounts and payment methods behind them, in multiple currencies.

<p align="center">
  <img src="docs/screenshots/dashboard.jpg" alt="Dashboard" width="25%">
  <img src="docs/screenshots/expenses.jpg" alt="Expenses" width="25%">
  <img src="docs/screenshots/savings-buckets.jpg" alt="Savings buckets" width="25%">
  <img src="docs/screenshots/mobile-dashboard.jpg" alt="Dashboard on mobile" width="6.3%">
  <img src="docs/screenshots/mobile-expenses.jpg" alt="Expenses on mobile" width="6.3%">
</p>

## Features

- Expenses and income, one-time or recurring on flexible schedules
- Accounts and payment methods, each account in its own currency
- Credit card tracking with statement closing and due dates
- Savings buckets with optional targets and deadlines
- Categories, income sources and taxes
- Multi-currency with automatic exchange rates and totals in the currency of your choice
- Customizable dashboard with monthly summary, spending breakdowns, savings progress, upcoming expenses and card payments
- Charts and a spending heatmap
- Multi-user, with separate data per user
- API access with API keys

## Self-hosting with Docker

### Requirements

- A running MariaDB or MySQL server
- An [Open Exchange Rates](https://openexchangerates.org/signup) API key (the free plan is enough)

### Environment variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `JWT_SECRET` | Yes | | Secret used to sign login tokens. Generate one with `openssl rand -base64 48`. |
| `JWT_DURATION` | No | `12h` | How long a login session lasts, for example `12h` or `7d`. |
| `OPENEXCHANGERATES_API_KEY` | Yes | | API key for Open Exchange Rates. |
| `DB_DRIVER` | No | `mariadb` | `mariadb` or `mysql`. |
| `DB_HOST` | No | `localhost` | Database host. |
| `DB_PORT` | No | `3306` | Database port. |
| `DB_USERNAME` | No | `openexpensestracker` | Database user. |
| `DB_PASSWORD` | No | `openexpensestracker` | Database password. |
| `DB_NAME` | No | `openexpensestracker` | Database name. |
| `DB_LOGGING` | No | `false` | Log SQL queries. |
| `ICS_FETCH_ALLOW_PRIVATE_NETWORKS` | No | `false` | Allow holiday calendar URL imports from localhost and private network addresses. |
| `TRUSTED_PROXIES` | No | `loopback` | Comma-separated IPs or CIDR subnets of your reverse proxies, used to read the client IP for rate limiting. Also accepts `loopback`, `linklocal` and `uniquelocal`. |
| `TZ` | No | | Container time zone. |

### Running

#### Docker

```sh
docker run -p 3000:3000 \
  -e JWT_SECRET="<value>" \
  -e OPENEXCHANGERATES_API_KEY="<value>" \
  ghcr.io/sjgar98/open-expenses-tracker:latest
```

#### Docker Compose

```yaml
services:
  app:
    image: ghcr.io/sjgar98/open-expenses-tracker:latest
    environment:
      JWT_SECRET: "<value>"
      OPENEXCHANGERATES_API_KEY: "<value>"
    ports:
      - "3000:3000"
```

### Sign up

Open `http://localhost:3000` and sign up. The first account you create is the administrator.

Anyone who can reach the app can sign up, so keep that in mind before you expose it to the internet. To serve it on a domain with HTTPS, put a reverse proxy such as Caddy, Traefik or nginx in front of it.

## License

[MIT](LICENSE.md)
