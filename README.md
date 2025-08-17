# Job Board API (Mini LinkedIn)

Features:
- Users: register/login with roles (recruiter / seeker)
- Jobs: add/list/get (recruiter posts jobs)
- Applications: apply to jobs, list applications for a job


Endpoints:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/jobs (recruiter)
- GET  /api/jobs?q=search
- GET  /api/jobs/:id
- POST /api/applications (apply)
- GET  /api/applications/job/:jobId (recruiter)
