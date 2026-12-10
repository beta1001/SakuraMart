# SakuraMart — SonarQube Verification Report

This report documents the actual, verified results from running SonarScanner CLI against **SakuraMart (さくらマート)** inside the Docker Compose environment. All numbers and findings below were retrieved directly from the live SonarQube REST API (`/api/measures/component`, `/api/issues/search`, `/api/hotspots/search`, `/api/qualitygates/project_status`, `/api/ce/task`, `/api/qualityprofiles/search`, and `/api/rules/show`).

## Verification Summary Table

| Finding | Required result | Actual verified result |
|---|---|---|
| Bugs | At least one | **10** (`reliability_rating = 3.0` / C) |
| Code smells | Several | **9** (`sqale_rating = 1.0` / A) |
| Vulnerabilities | At least one, if supported | **8** (`security_rating = 4.0` / D) |
| Security hotspots | Ideally one | **0** (Not emitted as `SECURITY_HOTSPOT` in SonarQube Community Build `26.12.0.136340`; see Limitations below) |
| Duplicated code | Some duplicated lines, if detected | **6.9%** (**140** duplicated lines across **6** duplicated blocks out of 2,032 total lines) |
| Technical debt | Measurable value | **33 min** (`sqale_index = 33`, `sqale_debt_ratio = 0.1%`) |
| Quality Gate | Passed or failed | **Passed (`OK`)** |

---

## Analysis Information

- **SonarQube version:** `26.12.0.136340` (SonarQube Community Build, Docker image `sonarqube:26.12.0.136340-community`)
- **Scanner version:** `SonarScanner CLI 8.5.0.16571` (Docker image `sonarsource/sonar-scanner-cli:12.5.0.4351_8.5.0`)
- **Project key:** `sakuramart`
- **Project name:** `SakuraMart`
- **Analysis date:** `2026-12-10T01:01:21+0000` (Compute Engine task `b85e6a63-aedd-4e28-ad3b-ee5dbd8639a0`, status `SUCCESS`)
- **Languages analyzed:** JavaScript (`js`, covering `.js` and `.jsx` across backend and frontend; `1,833` NCLOC)
- **Files analyzed:** `23` source files (`frontend/src` and `backend/src`)
- **Quality Profile:** `Sonar way core` (`js`, `200` active rules, default profile)
- **Quality Gate used:** `Sonar way` (default Quality Gate; `alert_status = OK`, `caycStatus = compliant`)

---

## Real Examples (Verified from `/api/issues/search` and `/api/measures/component_tree`)

> Note on SonarQube classification: **Bugs**, **Code smells**, **Vulnerabilities**, and **Security hotspots** are distinct finding categories. None of the Security Hotspots or Vulnerabilities listed below should be conflated; in particular, `security_hotspots` was `0` in this analysis, while `8` findings were reported under the `VULNERABILITY` type.

### 1. Bugs (`10` detected)

- **Type:** `BUG` (`MAJOR`)
  - **File path:** `backend/src/utils/legacyPricing.js` (line 8) and `frontend/src/utils/cartHelpers.js` (line 5)
  - **Rule identifier:** `javascript:S3923`
  - **Short explanation:** All branches in a conditional structure (`if / else if / else`) have the exact same implementation (`return 6.5;` / `return 'Standard SakuraMart Demo Delivery';`).
  - **Why SonarQube reported it:** Control-flow analysis detected identical code blocks in every branch of the conditional, indicating redundant logic or a likely copy-paste bug.

- **Type:** `BUG` (`MAJOR`)
  - **File path:** `backend/src/utils/legacyPricing.js` (line 65), `backend/src/routes/orders.js` (line 96), and `frontend/src/utils/cartHelpers.js` (line 33)
  - **Rule identifier:** `javascript:S2688`
  - **Short explanation:** Direct comparison with `NaN` (`if (parsedQty === NaN)` and `if (qty === NaN)`).
  - **Why SonarQube reported it:** In JavaScript, `x === NaN` always evaluates to `false`. SonarQube flags this as a reliability bug and recommends `isNaN()` / `Number.isNaN()`.

- **Type:** `BUG` (`MAJOR`)
  - **File path:** `backend/src/server.js` (line 73), `frontend/src/pages/HomePage.jsx` (line 29), `frontend/src/pages/ProductDetailPage.jsx` (line 21), `frontend/src/pages/OrderConfirmationPage.jsx` (line 21), and `frontend/src/pages/OrdersListPage.jsx` (line 21)
  - **Rule identifier:** `javascript:S9383`
  - **Short explanation:** Floating Promises (`startServer()`, `loadInitial()`, `loadProduct()`, `load()`, `loadOrders()`) are invoked without `await`, `.catch()`, or explicit `void`.
  - **Why SonarQube reported it:** Unhandled Promise rejections can fail silently or crash a Node.js process depending on runtime configuration.

### 2. Code Smells (`9` detected)

- **Type:** `CODE_SMELL` (`BLOCKER`)
  - **File path:** `backend/src/utils/legacyPricing.js` (line 6) and `frontend/src/utils/cartHelpers.js` (line 3)
  - **Rule identifier:** `javascript:S3516`
  - **Short explanation:** `calculateShippingEstimate` and `getShippingMessage` always return the same value regardless of input arguments.
  - **Why SonarQube reported it:** All execution paths evaluate to an identical return value, making parameters and branches dead/misleading code.

- **Type:** `CODE_SMELL` (`MAJOR`)
  - **File path:** `backend/src/utils/legacyPricing.js` (line 77), `backend/src/routes/orders.js` (line 107), and `frontend/src/utils/cartHelpers.js` (line 44)
  - **Rule identifier:** `javascript:S6679`
  - **Short explanation:** Self-comparison (`if (tmp === tmp && tmp < 0)` and `if (count === count && count === 0)`).
  - **Why SonarQube reported it:** Comparing a variable to itself is unnecessary unless testing for `NaN`, in which case `Number.isNaN()` should be used explicitly.

- **Type:** `CODE_SMELL` (`MINOR`)
  - **File path:** `backend/src/routes/orders.js` (lines 74, 96), `backend/src/utils/legacyPricing.js` (line 65), and `frontend/src/utils/cartHelpers.js` (line 33)
  - **Rule identifier:** `javascript:S7773`
  - **Short explanation:** Uses global `parseInt` / `NaN` instead of `Number.parseInt` / `Number.NaN`.
  - **Why SonarQube reported it:** Modern ES2015+ `Number.*` methods avoid global scope pollution and inconsistent implicit coercions.

### 3. Vulnerabilities (`8` detected)

- **Type:** `VULNERABILITY` (`CRITICAL`)
  - **File path:** `backend/src/utils/legacyPricing.js` (line 22) and `frontend/src/pages/CheckoutPage.jsx` (line 57)
  - **Rule identifier:** `javascript:S5852`
  - **Short explanation:** Email validation uses a regular expression with nested quantifiers (`/^([a-zA-Z0-9]+)+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/`), safely guarded at runtime by a `120`-character length cap.
  - **Why SonarQube reported it:** Nested repetition quantifiers can trigger exponential backtracking (ReDoS) on crafted strings.

- **Type:** `VULNERABILITY` (`CRITICAL`)
  - **File path:** `backend/src/utils/legacyPricing.js` (line 38)
  - **Rule identifier:** `javascript:S4790`
  - **Short explanation:** Uses `crypto.createHash('md5')` to compute a non-sensitive demo receipt checksum.
  - **Why SonarQube reported it:** MD5 is cryptographically broken and flagged by static analysis whenever invoked via Node's `crypto` module.

- **Type:** `VULNERABILITY` (`MAJOR`)
  - **File path:** `backend/src/utils/legacyPricing.js` (lines 44, 45) and `backend/src/routes/orders.js` (line 137)
  - **Rule identifier:** `javascript:S2245`
  - **Short explanation:** Uses `Math.random()` to construct demo tracking and order reference strings.
  - **Why SonarQube reported it:** `Math.random()` is not a cryptographically secure PRNG; SonarQube flags it in token/reference generation contexts.

- **Type:** `VULNERABILITY` (`MAJOR`)
  - **File path:** `backend/src/server.js` (line 13)
  - **Rule identifier:** `javascript:S5122`
  - **Short explanation:** Permissive CORS configuration (`app.use(cors({ origin: '*' }))`).
  - **Why SonarQube reported it:** Allowing any origin (`*`) removes cross-origin isolation if sensitive endpoints are later added.

- **Type:** `VULNERABILITY` (`MINOR`)
  - **File path:** `backend/src/server.js` (line 10)
  - **Rule identifier:** `javascript:S5689`
  - **Short explanation:** Express leaves the `X-Powered-By` header enabled by default.
  - **Why SonarQube reported it:** Disclosing framework identity/version headers aids automated fingerprinting.

### 4. Security Hotspots (`0` detected)

- No findings were classified as `SECURITY_HOTSPOT` (`security_hotspots = 0`). See **Important Limitations** below for the exact verified cause.

### 5. Duplicated Code (`6.9%` — `140` duplicated lines, `6` blocks)

- **Backend duplication (`48` duplicated lines, `2` blocks):**
  - `backend/src/utils/legacyPricing.js` (`24` lines, `19.4%`, `1` block)
  - `backend/src/routes/orders.js` (`24` lines, `14.3%`, `1` block)
  - **Explanation:** The subtotal, shipping, and tax calculation loop is duplicated verbatim across both files.
- **Frontend duplication (`92` duplicated lines, `4` blocks):**
  - `frontend/src/components/ProductCard.jsx` (`47` lines, `75.8%`, `2` blocks)
  - `frontend/src/components/FeaturedShelf.jsx` (`45` lines, `57.7%`, `2` blocks)
  - **Explanation:** The price formatting, stock availability text, and card JSX markup are duplicated across both components.

### 6. Technical Debt (`33` minutes)

- **Remediation effort (`sqale_index`):** `33` minutes (`0.1%` technical debt ratio, Maintainability Rating `1.0` / `A`).
- Derived from the `9` detected Code Smells across backend and frontend JavaScript files.

### 7. Quality Gate (`OK` / Passed)

- **Quality Gate:** `Sonar way` (default)
- **Status:** `OK` (Passed)
- **Why it passed despite 10 Bugs, 8 Vulnerabilities, 9 Code Smells, and 6.9% Duplication:** The built-in `Sonar way` Quality Gate evaluates conditions on **New Code** (`Clean as You Code`). On an initial baseline scan with no prior analysis period, no New Code conditions fail, so `alert_status` is `OK`.

---

## Important Limitations & Honest Observations

1. **Why Security Hotspots reported `0`:**
   - Querying `/api/rules/search?types=SECURITY_HOTSPOT` on the live `sonarqube:26.12.0.136340-community` instance returned `0` rules globally across all installed analyzers, and `0` active `SECURITY_HOTSPOT` rules in the default `Sonar way core` JavaScript profile.
   - Rules that older SonarQube versions (such as 9.9 LTS / 10.x) categorized as Security Hotspots (`javascript:S2245`, `javascript:S4790`, `javascript:S5122`, `javascript:S5689`, `javascript:S5852`) are still present and active in `26.12.0.136340`, **but they are typed as `VULNERABILITY`** in this version (`8` vulnerabilities reported).
   - **Workshop note:** If you specifically want SonarQube's dedicated *Security Hotspots* tab populated with `SECURITY_HOTSPOT` items during a demo, use an LTA/9.9 image (e.g., `sonarqube:9.9.8-community`) where rules like `S2245`, `S5122`, and `S4790` carry `type=SECURITY_HOTSPOT`.

2. **Why some intentional smells did not fire under the default profile:**
   - By default, SonarQube `26.12.0.136340` assigns the `Sonar way core` (`200` rules) profile rather than `Sonar way extended` (`252` rules) or `Sonar way comprehensive` (`425` rules).
   - Rules such as `var` usage (`S3504`), unused local variables (`S1481`), duplicated string literals (`S1192`), and commented-out code (`S125`) are disabled in `Sonar way core` and only active in `Sonar way extended` / `Sonar way comprehensive`.
   - Switching the project's JavaScript Quality Profile to **Sonar way extended** or **Sonar way comprehensive** in **Project Settings → Quality Profiles** and re-running `docker compose run --rm sonarscanner` will immediately surface those additional code smells without any code edits.

3. **Why React `dangerouslySetInnerHTML` and cleartext `http://` did not trigger additional issues:**
   - `SeasonalBanner.jsx` passes a static string constant (`STATIC_PROMO_HTML`) to `dangerouslySetInnerHTML` (which Community Build without commercial taint analysis does not flag as XSS), and `javascript:S5332` (`http://` cleartext URL) only triggers for specific sensitive protocol/API patterns rather than a plain string assignment.
   - To make more code smells visible under `Sonar way core` without changing profiles, you can add functions exceeding the default Cognitive Complexity threshold (`15` in `javascript:S3776`) or assign `Sonar way extended` as the project's profile.
