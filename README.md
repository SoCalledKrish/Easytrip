# EazyTrip - Travel Information & Planning Platform

A comprehensive travel planning platform that helps users discover destinations, understand travel distances and costs, and plan their trips efficiently.

## 🚀 Features

- **City Discovery**: Explore tourist destinations with detailed information
- **Travel Planning**: Calculate distances, travel times, and costs
- **Day & Weekend Trips**: Find nearby destinations for short getaways
- **Experience Recommendations**: Discover activities and experiences
- **Stay Area Guidance**: Get recommendations on where to stay
- **Cost Estimation**: Transparent budget planning for your trips

## 📁 Project Structure

```
easytrip/
├── backend/          # FastAPI backend application
├── frontend/         # Next.js frontend application
├── database/         # SQL migrations and seed data
├── docs/             # Documentation files
├── README.md         # This file
└── tech_stack.md     # Technical stack documentation
```

## 🛠️ Tech Stack

- **Backend**: Python 3.11+ with FastAPI
- **Frontend**: Next.js 16 with TypeScript and Tailwind CSS
- **Database**: PostgreSQL 15+
- **Cache**: Redis (planned)
- **Deployment**: Docker, GitHub Actions (planned)

See [tech_stack.md](./tech_stack.md) for detailed technical documentation.

## 🏃 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 15+
- Docker (optional, for a local database)

### Installation

Run these from the project folder (PowerShell).

**1. Database.** Use either one:

- Local: `docker compose up -d --wait db`
- Supabase: copy the connection string from your project's dashboard

**2. Backend**

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python -m pip install -r ../requirements.txt
# Create .env from .env.example, then fill in DATABASE_URL and JWT_SECRET
.\venv\Scripts\python manage_db.py setup
.\venv\Scripts\python -m uvicorn app.main:app --reload
```

`manage_db.py setup` creates the tables and loads the sample data. It records what it has
applied, so it is safe to run again after adding a migration. If you created the tables by
hand, run `manage_db.py baseline 018` first, using the number of the last file you applied.

API docs: http://localhost:8000/docs

**3. Frontend** (second terminal)

```powershell
cd frontend
npm install
npm run dev
```

Site: http://localhost:3000. Set `NEXT_PUBLIC_API_URL` in `frontend/.env.local` if the backend is
not on `http://127.0.0.1:8000`.

### Tests

```powershell
cd backend
.\venv\Scripts\python -m pytest
```

`test_api.py` needs a seeded local database and is skipped against a remote one, because it creates
and deletes users.

### How the numbers work

- **Data**: prices, distances, hours and facilities in `database/seed` are approximate sample
  values. Check them against official sources before launch.
- **Day trips** are up to 60 km by road and **weekend trips** up to 300 km.
- **Missing routes** are estimated from coordinates and labelled "About" in the interface.
- **Trip cost** assumes two people per room and four per car. Rules are in
  `backend/app/planning.py`.
- **Photos** come from Wikimedia Commons. Keep the credits, which most of the licences require.

## � Git Deployment Strategy

This project uses a **three-branch Git workflow** with automated pull requests for streamlined deployments:

### Branch Hierarchy

1. **feature/** → **develop** (Development branch)
   - Feature branches follow the pattern `feature/*`
   - CI runs on all feature branch pushes for sanity checks
   - Developers create pull requests to merge features into `develop`

2. **develop** → **master** (Production branch)
   - After a pull request is merged into `develop`, GitHub Actions automatically creates a PR from `develop` to `master`
   - `master` is the primary production-ready branch
   - Automated workflow: `.github/workflows/auto-pr-develop-to-master.yml`

3. **master** → **main** (Backup branch)
   - After a pull request is merged into `master`, GitHub Actions automatically creates a PR from `master` to `main`
   - `main` serves as a backup copy synchronized with master
   - Automated workflow: `.github/workflows/auto-pr-master-to-main.yml`

### Automated CI/CD Workflows

- **Feature Branch CI** (`feature-ci.yml`): Validates code quality on every push to feature branches
- **Auto PR: develop → master** (`auto-pr-develop-to-master.yml`): Creates automatic pull requests when changes merge to develop
- **Auto PR: master → main** (`auto-pr-master-to-main.yml`): Creates automatic pull requests when changes merge to master, keeping main in sync as a backup

### Workflow Example

```
feature/user-auth (push)
    ↓
  [CI runs]
    ↓
  (Create PR) → develop
    ↓
  (Manual review & merge to develop)
    ↓
  [Auto-create PR] develop → master
    ↓
  (Review & merge to master - Production!)
    ↓
  [Auto-create PR] master → main
    ↓
  (Merge to main - Backup sync)
```

## �📝 Development Roadmap

- [x] Project setup and structure
- [x] Database schema and models
- [x] Backend API development
- [x] Frontend UI development
- [ ] Testing and deployment

## 📄 License

This project is licensed under the MIT License.


## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
