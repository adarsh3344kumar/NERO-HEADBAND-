Fullstack rewrite (minimal demo)

Backend (Flask):
- Run:
  - create virtualenv (recommended)
    python -m venv .venv
    .\.venv\Scripts\activate
  - install deps
    pip install -r requirements.txt
  - start server
    python app.py
  - Backend runs at http://localhost:5000

Frontend (static using React CDN):
- Serve files in `frontend` folder on port 8000
  - Option A (Python):
    cd frontend
    python -m http.server 8000
  - Option B (PowerShell helper):
    .\scripts\serve-static.ps1
  - Open: http://localhost:8000

Endpoints:
- GET /api/health
- POST /api/register {email,password} -> returns token
- POST /api/login {email,password} -> returns token
- GET/POST /api/waitlist
- GET/POST /api/orders
- GET /api/admin/waitlist (requires Authorization: Bearer <token> and admin user)
- GET /api/admin/orders (requires admin)

Notes:
- First registered user becomes admin for convenience
- Tokens are simple hex tokens stored in DB (not JWT)
