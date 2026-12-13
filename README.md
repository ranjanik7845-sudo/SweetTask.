# SweetTask – Your Cute Productivity Buddy

SweetTask is a soft pastel, responsive to-do list web application built with HTML5, CSS3, and modular ES6+ JavaScript. Designed around warm peach, blush pink, cream, and lavender tones, it combines full task CRUD management, priority filtering, per-user LocalStorage persistence, flying heart burst animations, and cheerful completion compliments—all running 100% client-side with zero backend or paid APIs required.

> **Demo Authentication Notice:** SweetTask is a frontend learning project. Account registration, login, and password fields are stored locally in your browser's `window.localStorage` for demonstration purposes only and are not secure production authentication.

---

## Features

- **Landing Page (`index.html`)**
  - Soft pastel editorial hero, feature overview, daily workflow guide, and an interactive live task celebration preview.
- **Demo Authentication (`login.html` & `register.html`)**
  - Registration with full name, email validation, password length check, confirm-password matching, and duplicate-account detection.
  - Login with email/password validation, friendly error alerts, show/hide password toggles, "Remember me" support, and a one-click **Fill Demo Account** helper (`demo@sweettask.app` / `SweetTask123!`).
  - Session guard protecting `dashboard.html` and clean logout without deleting saved user tasks.
- **Personalized Dashboard (`dashboard.html`)**
  - Time-of-day greeting using the signed-in user's name, current date, and refreshable motivational quotes.
  - Live statistics cards (**Total Tasks**, **Active Tasks**, **Completed**, **High Priority**) and an animated completion progress bar.
- **Complete Task CRUD**
  - **Create:** Add tasks with title, description, due date, category (`Personal`, `Work`, `Study`, `Wellness`, `Home`, `Creative`), and priority (`High`, `Medium`, `Low`).
  - **Read:** Responsive task cards with clear priority badges, overdue highlighting, and unboxed metadata.
  - **Update:** Accessible Edit Task modal to update title, description, due date, category, and priority.
  - **Delete:** Accessible confirmation dialog before removing individual tasks or clearing all completed tasks.
  - **Complete:** Toggle tasks between active and completed states with immediate DOM updates.
- **Advanced Filtering, Search & Sorting**
  - Filter tabs for **All Tasks**, **Active**, **Completed**, **High Priority**, **Medium Priority**, and **Low Priority**.
  - Live search by task title (with quick clear button) and sorting by **Newest First**, **Oldest First**, **Due Date**, and **Priority (High First)**.
- **Flying Heart Burst & Cute Compliments**
  - Completing an active task launches an animated burst of pastel pink, coral, peach, and lavender SVG hearts plus sparkles around the task button, then cleans up temporary DOM nodes automatically.
  - Displays a randomized, animated compliment toast popup on every task completion.
- **Per-Account LocalStorage Persistence**
  - Every demo account stores its own isolated task list (`sweettask_tasks_<userId>`), preserving tasks across page refreshes, browser restarts, and logouts.

---

## Technology Stack

- **HTML5** (semantic markup & accessible ARIA attributes)
- **CSS3** (custom properties, Flexbox, CSS Grid, `@keyframes` animations, `prefers-reduced-motion` support)
- **JavaScript (ES6+)** (ES modules, DOM manipulation, event delegation, `window.localStorage` JSON helpers)
- **Typography:** `Outfit` & `Plus Jakarta Sans` via Google Fonts
- **Icons:** Crisp inline Lucide-compatible SVG icons

---

## Color Palette

| Role | Hex |
| :--- | :--- |
| Soft Peach | `#FFB5A7` |
| Blush Pink | `#F8D0CB` |
| Cream | `#F8EEEA` |
| Light Peach | `#F7D9C1` |
| Pastel Orange | `#FFC99F` |
| Lavender Accent | `#DCC8F5` |
| Dark Text | `#55434A` |

---

## Project Structure

```text
SweetTask/
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── CSS/
│   ├── style.css
│   ├── auth.css
│   └── dashboard.css
├── JS/
│   ├── auth.js
│   ├── tasks.js
│   └── animations.js
├── images/
│   ├── hero-desk.jpg
│   ├── auth-stationery.jpg
│   └── empty-planner.jpg
└── README.md
```

---

## Running Locally

Because SweetTask uses ES6 modules (`<script type="module">`), serve the folder over a local HTTP server rather than opening `file://` directly.

### Option 1: Using Vite / Node.js (Recommended in this workspace)
```bash
npm install
npm run dev
```
Then open `http://localhost:3000` in your browser.

### Option 2: Using VS Code Live Server or Python
```bash
# With Python 3
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

---

## Screenshots & Visual Assets

- **Hero Workspace (`images/hero-desk.jpg`):** Sunlit cream planner, peach sticky notes, and lavender fountain pen welcoming visitors on `index.html`.
- **Auth Stationery (`images/auth-stationery.jpg`):** Minimalist blush silk ribbon and cotton stationery backdrop on `login.html` and `register.html`.
- **Empty Planner State (`images/empty-planner.jpg`):** Illustrated open notebook with coral heart bookmark shown when a user has zero tasks on `dashboard.html`.

*(After deploying to GitHub Pages, you can add live browser screenshots of the Dashboard, Task Filters, and Flying Hearts animation to `images/` and link them here.)*

---

## Deploying to GitHub & GitHub Pages

SweetTask uses relative asset paths (`./CSS/...`, `./JS/...`, `./images/...`) so it works directly on GitHub Pages without a backend server.

1. **Create a GitHub Repository Named `SweetTask`**
   - Sign in to GitHub and click **New repository**.
   - Name the repository **`SweetTask`**, choose **Public**, and click **Create repository**.

2. **Upload or Push All Project Files to `main`**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SweetTask pastel to-do web app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/SweetTask.git
   git push -u origin main
   ```
   *(Alternatively, upload all project files—`index.html`, `login.html`, `register.html`, `dashboard.html`, `CSS/`, `JS/`, `images/`, and `README.md`—directly through the GitHub web interface to the `main` branch.)*

3. **Enable GitHub Pages**
   - Open your `SweetTask` repository on GitHub and go to **Settings** -> **Pages**.
   - Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   - Select the **`main`** branch and **`/ (root)`** folder, then click **Save**.

4. **Get Your Live Website URL**
   - Wait 1–2 minutes for GitHub Pages to finish deploying.
   - Refresh the **Settings** -> **Pages** screen to view your live URL at the top of the page (it will follow the format `https://<your-username>.github.io/SweetTask/`).
