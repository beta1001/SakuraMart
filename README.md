# SakuraMart (さくらマート) — SonarQube Workshop MERN Application

**SakuraMart** is a functional, Japanese-inspired MERN e-commerce demo storefront deliberately built with controlled, realistic code-quality issues for a **15-minute university workshop on static code analysis with SonarQube**.

> **Educational Warning:** This codebase intentionally includes reliability bugs, code smells, duplicated blocks, and static security findings (using safe, non-exploitable demo patterns) so SonarQube can detect and display them. Do **not** use these intentional patterns as a reference for production software.

---

## Architecture

```text
+-------------------+       /api/* proxy        +--------------------+       Mongoose        +-------------------+
|  React Frontend   | ------------------------> |   Express Backend  | --------------------> |     MongoDB       |
|  (Nginx :3000)    |                           |   (Node.js :5000)  |                       |  (Internal :27017)|
+-------------------+                           +--------------------+                       +-------------------+

+-------------------+     mounts repo & scans   +--------------------+
|  SonarScanner CLI | ------------------------> |  SonarQube Server  |
|  (on-demand job)  |     over sakuramart-net   |  (Community :9000) |
+-------------------+                           +--------------------+
```

- **Dedicated Docker network:** `sakuramart-net`
- **Persistent named volumes:** `mongodb_data`, `sonarqube_data`, `sonarqube_extensions`, `sonarqube_logs`
- **MongoDB isolation:** Port `27017` is **not** exposed to the host machine; only `backend` accesses it over `sakuramart-net`.

---

## Technologies & Pinned Image Versions

| Component | Technology / Image |
|---|---|
| Frontend | React 18, React Router 6, Vite 6 (`node:22.22-alpine3.24` builder + `nginx:1.27-alpine3.21`) |
| Backend | Node.js 22, Express 4, Mongoose 8 (`node:22.22-alpine3.24`) |
| Database | MongoDB 8 (`mongo:8.0.40-noble`) |
| Static Analysis Server | SonarQube Community Build (`sonarqube:26.12.0.136340-community`) |
| Static Analysis CLI | SonarScanner CLI (`sonarsource/sonar-scanner-cli:12.5.0.4351_8.5.0`) |

---

## Project Structure

```text
sakuramart/
├── backend/
│   ├── src/
│   │   ├── data/seedProducts.js        # Seeds 16 Japanese products on startup
│   │   ├── models/Order.js             # Demonstration order schema
│   │   ├── models/Product.js           # Product schema
│   │   ├── routes/categories.js        # GET /api/categories
│   │   ├── routes/orders.js            # GET/POST /api/orders (includes duplicated pricing logic)
│   │   ├── routes/products.js          # GET /api/products, /search, /:id
│   │   ├── utils/legacyPricing.js      # Intentional bugs, smells, duplication & security findings
│   │   └── server.js                   # Express app & MongoDB connection retry
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── public/images/                  # 8 local Japanese-themed SVG product illustrations
│   ├── src/
│   │   ├── components/
│   │   │   ├── FeaturedShelf.jsx       # Duplicated card formatting for CPD demo
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx         # Duplicated card formatting for CPD demo
│   │   │   └── SeasonalBanner.jsx      # Static demo banner using dangerouslySetInnerHTML
│   │   ├── pages/
│   │   │   ├── CartPage.jsx
│   │   │   ├── CheckoutPage.jsx        # Demo checkout form with intentional weak email regex
│   │   │   ├── HomePage.jsx
│   │   │   ├── OrderConfirmationPage.jsx
│   │   │   ├── OrdersListPage.jsx
│   │   │   └── ProductDetailPage.jsx
│   │   ├── styles/sakura.css
│   │   ├── utils/api.js
│   │   ├── utils/cartHelpers.js        # Intentional cart calculation bugs & smells
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
├── sonar-project.properties
├── run-analysis.ps1
├── run-analysis.sh
├── .env.example
├── .gitignore
├── README.md
└── verify-sonarqube.md
```

---

## Prerequisites

- **Docker Engine / Docker Desktop** with **Docker Compose v2+**
- At least **4 GB RAM** allocated to Docker (SonarQube + Elasticsearch + MongoDB)
- Copy `.env.example` to `.env` when configuring your SonarQube token:
  ```bash
  cp .env.example .env
  ```

---

## One-Command Startup

Start MongoDB, Express backend, React frontend, and SonarQube Community Build with one command:

```bash
# Start all services
docker compose up --build -d

# View running containers
docker compose ps

# View logs
docker compose logs -f
```

`sonarscanner` uses a Compose `scanner` profile so it does **not** run in a loop on startup; you invoke it on demand once SonarQube is healthy.

---

## Application URLs

- **SakuraMart Storefront (Frontend):** http://localhost:3000
- **Backend REST API Health:** http://localhost:5000/api/health
- **Backend Products API:** http://localhost:5000/api/products
- **SonarQube Web Interface:** http://localhost:9000

---

## SonarQube Setup & Token Generation

1. **Wait for SonarQube readiness:**
   Check `docker compose ps` until `sakuramart-sonarqube` shows `(healthy)`, or check http://localhost:9000/api/system/status for `"status":"UP"`.
2. **Access SonarQube:**
   Open http://localhost:9000 in your browser.
   - Default initial login: username `admin`, password `admin` (you will be prompted to set a new password on first browser login).
3. **Generate a SonarQube token:**
   - Click your profile avatar (top right) → **My Account** → **Security**.
   - Enter a token name (e.g., `sakuramart-workshop`), choose **Global Analysis Token** (or **User Token**), click **Generate**, and copy the `squ_...` token.
4. **Provide the token via environment variable** (never commit tokens to Git):
   - Add `SONAR_TOKEN=squ_your_token_here` to your local `.env` file, **or**
   - Export it in your shell before running the scanner:
     - Bash: `export SONAR_TOKEN=squ_your_token_here`
     - PowerShell: `$env:SONAR_TOKEN="squ_your_token_here"`

---

## Running SonarScanner On Demand

Once SonarQube is healthy and `SONAR_TOKEN` is set:

```bash
# Run SonarScanner on demand
docker compose run --rm sonarscanner
```

### Single-Command Start + Wait + Analyze

If you want one script that starts the stack, waits until SonarQube reports `UP`, runs `sonarscanner`, and exits with the scanner's status code (requires `SONAR_TOKEN` in `.env` or your shell):

- **PowerShell (Windows):**
  ```powershell
  .\run-analysis.ps1
  ```
- **Bash (Linux/macOS/Git Bash):**
  ```bash
  ./run-analysis.sh
  ```

### Rerunning Analysis

After editing source files (or changing Quality Profiles in SonarQube), rerun analysis immediately without rebuilding containers:

```bash
docker compose run --rm sonarscanner
```

---

## Viewing the Analysis & Quality Gate

1. Open http://localhost:9000/dashboard?id=sakuramart.
2. Inspect **Overview** for the **Quality Gate** (`Sonar way` by default — note that the default `Sonar way` Quality Gate evaluates New Code only and therefore reports `Passed` on the initial baseline scan).
3. Open **Issues** to filter by Bugs, Code Smells, and Vulnerabilities, and **Measures → Duplications** to inspect the duplicated blocks across `frontend/src` and `backend/src`.
4. See [verify-sonarqube.md](./verify-sonarqube.md) for the verified findings captured from a live run of this project.

---

## Troubleshooting

- **SonarQube fails to start on Windows/Linux with `vm.max_map_count` errors:**
  `SONAR_ES_BOOTSTRAP_CHECKS_DISABLE=true` is already enabled in `docker-compose.yml` for local workshop convenience. If Docker still runs out of memory, increase Docker Desktop memory to at least 4 GB.
- **`sonarscanner` exits with `Not authorized`:**
  Confirm `SONAR_TOKEN` is populated in `.env` or exported in your current shell before running `docker compose run --rm sonarscanner`.
- **Frontend shows empty catalog:**
  Check `docker compose logs backend` to verify MongoDB finished seeding (`Seeded SakuraMart database with 16 sample products.`).

---

## Stopping the Environment

```bash
# Stop the environment (preserves database and SonarQube data)
docker compose down

# Stop and remove volumes (WARNING: deletes persistent MongoDB and SonarQube data)
docker compose down -v
```
