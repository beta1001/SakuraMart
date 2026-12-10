# SakuraMart — SonarQube Verification Report

This report documents the actual, verified results from running SonarScanner CLI against **SakuraMart (さくらマート)** inside the local Docker Compose environment (`http://localhost:9000`). All numbers and findings below were retrieved directly from the live SonarQube REST API (`/api/measures/component`, `/api/issues/search`, `/api/hotspots/search`, `/api/qualitygates/project_status`, `/api/ce/task`, `/api/qualityprofiles/search`, and `/api/rules/show`).

## Verification Summary Table

| Finding | Required result | Actual verified result |
|---|---|---|
| Bugs | At least one | **22** (`reliability_rating = 4.0` / D) |
| Code smells | Several | **20** (`sqale_rating = 1.0` / A) |
| Vulnerabilities | At least one, if supported | **12** (`security_rating = 4.0` / D) |
| Security hotspots | Ideally one | **0** (Deprecated / unified into Vulnerabilities in SonarQube Community Build `26.12.0.136340`; see Limitations below) |
| Duplicated code | Some duplicated lines, if detected | **6.3%** (**140** duplicated lines across **6** duplicated blocks out of 2,235 total lines) |
| Technical debt | Measurable value | **110 min (1h 50m)** (`sqale_index = 110`, `sqale_debt_ratio = 0.2%`) |
| Quality Gate | Passed or failed | **Failed (`ERROR`)** |

---

## Analysis Information

- **SonarQube version:** `26.12.0.136340` (SonarQube Community Build, Docker image `sonarqube:26.12.0.136340-community`)
- **Scanner version:** `SonarScanner CLI 8.5.0.16571` (Docker image `sonarsource/sonar-scanner-cli:12.5.0.4351_8.5.0`, using `/usr/bin/node` with `--max-old-space-size=512`)
- **Project key:** `sakuramart`
- **Project name:** `SakuraMart`
- **Analysis date:** `2026-12-10T20:42:40+0000` (Compute Engine task `c54aa8a9-43c6-4f21-ad87-838b64cc378e`, status `SUCCESS`)
- **Languages analyzed:** JavaScript (`js`, covering `.js` and `.jsx` across backend and frontend; `2,008` NCLOC)
- **Files analyzed:** `23` source files (`frontend/src` and `backend/src`)
- **Quality Profile:** `Sonar way core` (`js`, `200` active rules, default profile)
- **Quality Gate used:** `Sonar way` (default Quality Gate; `alert_status = ERROR`, failing `new_violations = 27`, `new_duplicated_lines_density = 6.83%`, `new_coverage = 0.0%`)

---

## Real Examples (Verified from `/api/issues/search` and `/api/measures/component_tree`)

> Note on SonarQube classification: **Bugs**, **Code smells**, **Vulnerabilities**, and **Security hotspots** are distinct finding categories. In SonarQube `26.12.0.136340`, former Security Hotspot rules are emitted under `VULNERABILITY` (`security_hotspots = 0`, `vulnerabilities = 12`).

### 1. Bugs (`22` detected — Reliability Rating `D`)

- **`javascript:S2688` (`MAJOR`, 4 occurrences):** Direct comparison with `NaN` (`if (parsedQty === NaN)` / `if (qty === NaN)`) in `backend/src/utils/legacyPricing.js`, `backend/src/routes/orders.js`, `frontend/src/utils/cartHelpers.js`, and `frontend/src/pages/CheckoutPage.jsx`.
- **`javascript:S3923` (`MAJOR`, 2 occurrences):** Identical implementations across all `if / else` branches in `backend/src/utils/legacyPricing.js` (`calculateShippingEstimate`) and `frontend/src/utils/cartHelpers.js` (`getShippingMessage`).
- **`javascript:S2871` (`CRITICAL`, 2 occurrences):** `Array.prototype.sort()` called without a numeric compare function in `backend/src/routes/products.js` and `backend/src/routes/categories.js` (also triggered in `legacyPricing.js` and `cartHelpers.js`).
- **`javascript:S2123` (`MAJOR`, 3 occurrences):** Useless post-increment assignment (`processed = processed++`, `indexCount = indexCount++`) in `backend/src/routes/products.js`, `backend/src/routes/categories.js`, and `backend/src/utils/legacyPricing.js`.
- **`javascript:S1244` (`MAJOR`, 2 occurrences):** Floating-point equality comparison (`0.1 + 0.2 === 0.3`) in `backend/src/utils/legacyPricing.js` and `frontend/src/utils/cartHelpers.js`.
- **`javascript:S1534` (`MAJOR`, 2 occurrences):** Duplicate property keys in object literals (`region` in `legacyPricing.js`, `bonusPoints` in `cartHelpers.js`).
- **`javascript:S1656` (`MAJOR`, 1 occurrence) & `javascript:S2201` (`MAJOR`, 1 occurrence):** Self-assignment (`primaryHost = primaryHost`) in `legacyPricing.js` and ignored `.trim()` return value in `backend/src/routes/products.js`.
- **`javascript:S9383` (`MAJOR`, 5 occurrences):** Unhandled floating Promises in `backend/src/server.js` and React `useEffect` loaders (`HomePage.jsx`, `ProductDetailPage.jsx`, `OrderConfirmationPage.jsx`, `OrdersListPage.jsx`).

### 2. Code Smells (`20` detected — `110 min` Technical Debt)

- **`javascript:S128` (`BLOCKER`, 5 occurrences):** Missing `break` statements causing switch-case fallthrough in `backend/src/utils/legacyPricing.js` (`normalizeDiscountTier`) and `frontend/src/utils/cartHelpers.js` (`getLegacyCartDiagnostics`).
- **`javascript:S3516` (`BLOCKER`, 2 occurrences):** Functions that always return the same value (`calculateShippingEstimate`, `getShippingMessage`).
- **`javascript:S7767` (`MAJOR`, 4 occurrences):** Bitwise `| 0` used to truncate numbers in `products.js`, `categories.js`, `legacyPricing.js`, and `cartHelpers.js`.
- **`javascript:S6679` (`MAJOR`, 3 occurrences):** Self-comparison (`tmp === tmp`, `count === count`) instead of `Number.isNaN()`.
- **`javascript:S6671` (`MAJOR`, 1 occurrence):** String literal passed to `Promise.reject(...)` in `backend/src/utils/legacyPricing.js`.
- **`javascript:S7773` (`MINOR`, 5 occurrences):** Global `parseInt` / `NaN` used instead of `Number.parseInt` / `Number.NaN`.

### 3. Vulnerabilities (`12` detected — Security Rating `D`)

- **`javascript:S5852` (`CRITICAL`, 4 occurrences):** Regular expressions with nested quantifiers prone to exponential backtracking (length-bounded at runtime for safety) in `backend/src/utils/legacyPricing.js` (`validateDemoEmail`, `validateDemoPostalCode`) and `frontend/src/pages/CheckoutPage.jsx`.
- **`javascript:S4790` (`CRITICAL`, 2 occurrences):** Weak hashing (`crypto.createHash('sha1')` and `crypto.createHash('md5')`) on non-sensitive demo receipt metadata in `backend/src/utils/legacyPricing.js`.
- **`javascript:S2245` (`MAJOR`, 4 occurrences):** Pseudorandom `Math.random()` used to generate tracking/order tokens in `backend/src/utils/legacyPricing.js` and `backend/src/routes/orders.js`.
- **`javascript:S5122` (`MAJOR`, 1 occurrence):** Permissive CORS (`app.use(cors({ origin: '*' }))`) in `backend/src/server.js`.
- **`javascript:S5689` (`MINOR`, 1 occurrence):** Express `X-Powered-By` header left enabled in `backend/src/server.js`.

### 4. Security Hotspots (`0` detected)

- No findings were classified as `SECURITY_HOTSPOT` (`security_hotspots = 0`). See **Important Limitations** below.

### 5. Duplicated Code (`6.3%` — `140` duplicated lines, `6` blocks)

- `backend/src/utils/legacyPricing.js` & `backend/src/routes/orders.js`: `48` duplicated lines (`2` blocks) for subtotal/shipping/tax calculation.
- `frontend/src/components/ProductCard.jsx` & `frontend/src/components/FeaturedShelf.jsx`: `92` duplicated lines (`4` blocks) for product card price/stock formatting and JSX.

### 6. Quality Gate (`ERROR` / Failed)

- **Quality Gate:** `Sonar way` (default)
- **Status:** `ERROR` (**Failed**)
- **Failing conditions (New Code):** `new_violations = 27` (> 0), `new_duplicated_lines_density = 6.83%` (> 3%), `new_coverage = 0.0%` (< 80%).

---

## Important Limitations & Honest Observations

1. **Why Security Hotspots reported `0`:**
   - Querying `/api/rules/search?types=SECURITY_HOTSPOT` on `sonarqube:26.12.0.136340-community` returned `0` rules globally across all installed analyzers. Former Security Hotspot rules (`S2245`, `S4790`, `S5122`, `S5689`, `S5852`) are typed as `VULNERABILITY` in SonarQube `26.12.0.136340` (`12` vulnerabilities reported, Security Rating `D`).
2. **Default Quality Profile (`Sonar way core`):**
   - `Sonar way core` activates `200` JS rules. Switching **Project Settings → Quality Profiles → JavaScript** to **Sonar way comprehensive** (`425` rules) and re-running `docker compose run --rm sonarscanner` will surface additional code smells (`var` usage, unused variables, cognitive complexity, duplicated string literals) without modifying any source code.
