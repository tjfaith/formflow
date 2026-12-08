
# FormFlow – Phase 0 Design Worksheet

## 1. Project Overview

Project: Dockerized 3-Tier App with Full CI/CD

Application: FormFlow

Architecture:
- Frontend: Next.js + TypeScript
- Backend: Express.js + TypeScript
- Database: PostgreSQL
- ORM: Prisma

Infrastructure:
- Docker
- Docker Compose
- Docker Hub
- GitHub Actions
- Azure Linux Virtual Machine

## 2.1 Tier Boundaries

### Tier 1 – Frontend
Technology: Next.js + TypeScript

Responsibilities:
- User interface
- Forms dashboard
- Form creation and editing
- Form listing and management
- Communicating with the backend API

Container:
formflow-frontend

### Tier 2 – Backend
Technology: Express.js + TypeScript

Responsibilities:
- REST API
- Request validation
- Business logic
- Database communication
- Error handling

ORM: Prisma

Container:
formflow-backend

### Tier 3 – Database
Technology: PostgreSQL

Responsibilities:
- Persistent storage
- Form records
- Database transactions
- Data integrity

Container:
formflow-postgres

### Why separate the tiers?

Each tier has a distinct responsibility.

Separating them allows independent development, deployment,
scaling and maintenance.

It also prevents application logic from being tightly
coupled to the database infrastructure.

## 2.2 Versioning and Tagging Strategy

We will use immutable Git commit SHA tags for Docker images.

Example:

formflow-frontend:git-a1b2c3d
formflow-backend:git-a1b2c3d

Both images will use the same Git commit identifier
for each application release.

We will also support semantic release tags:

v1.0.0
v1.1.0
v1.2.0

We will not push unversioned latest tags.

### Identifying the production version

The production VM will maintain a deployment environment
file containing the exact image tag currently deployed.

The running containers will also expose their image tags
through Docker inspection.

GitHub Actions deployment logs will record:
- Git commit SHA
- Image tags
- Deployment result
- Deployment timestamp

### Rollback procedure

1. Identify the currently deployed image tags.
2. Identify the previous known-good release.
3. Update the deployment environment file to the
   previous image tags.
4. Pull the previous Docker images.
5. Restart the application using Docker Compose.
6. Verify frontend, backend and database health.
7. Record rollback evidence and screenshots.

Database migrations will be designed with backward
compatibility in mind to avoid breaking older application
versions during rollback.

## 2.3 Secrets Handling Plan

### Required secrets

- PostgreSQL username
- PostgreSQL password
- Database connection URL
- Docker Hub username
- Docker Hub access token
- Azure VM SSH private key
- Azure VM public IP or hostname

### Local development

Secrets will be stored in environment files excluded
from Git using .gitignore.

### GitHub Actions

Deployment secrets will be stored in GitHub Actions
repository secrets.

### Production VM

Production environment variables will be stored in a
restricted environment file on the Linux VM.

### Security rules

- Never hardcode secrets in Dockerfiles.
- Never commit .env files.
- Never expose database credentials in frontend code.
- Never expose PostgreSQL directly to the public internet.
- Use restricted access to production credentials.
