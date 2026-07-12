# ✦ ResumeAI — AI-Powered Resume Builder
- [Live Demo](https://ai-resume-builder-omega-ochre.vercel.app/) — Click Here
An AI-powered resume builder that helps you create, update, and regenerate professional resumes in minutes — with full resume tracking so you never lose a version.

---

## 🚀 Features

- **AI Resume Generation** — Generate a polished, professional resume from your personal details, education, experience, skills, and projects.
- **Create & Update** — Build a new resume or edit an existing one anytime.
- **Regenerate** — Not happy with the output? Regenerate the resume with updated prompts/content without starting from scratch.
- **Resume Tracking** — Track the status of every resume you've generated (e.g. Pending, Completed) and view your full resume history.
- **PDF Export & Download** — Download your resume as a polished PDF, ready to share or submit.
- **Cloud Storage** — Resumes are generated as PDFs and stored securely via Cloudinary, with shareable public links.
- **Authentication** — Secure user accounts, so your resumes are private and always accessible.

---

## 🛠️ Tech Stack

**Frontend**
- [React](https://react.dev/) — UI library
- [TanStack Query](https://tanstack.com/query) — Server state management & data fetching
- [TanStack Router](https://tanstack.com/router) *(if used)* — Type-safe routing
- [Zustand](https://zustand-demo.pmnd.rs/) — Lightweight client-side state management
- [Zod](https://zod.dev/) — Schema validation for forms and API payloads
- Tailwind CSS — Styling

**Backend**
- [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) — REST API server
- [MongoDB](https://www.mongodb.com/) with [Prisma](https://www.prisma.io/) — Database & ORM
- [Cloudinary](https://cloudinary.com/) — PDF storage & delivery

**Other**
- JWT-based authentication
- RESTful API architecture

---

## 📁 Project Structure

```
ai-resume-builder/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── routes/
│   │   ├── store/           # Zustand stores
│   │   ├── schemas/         # Zod validation schemas
│   │   └── lib/
│   └── package.json
│
├── server/                 # Express backend
│   ├── controllers/
│   ├── routes/
│   ├── utils/               # PDF generation, Cloudinary upload helpers
│   ├── prisma/
│   └── package.json
│
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB instance (local or Atlas)
- Cloudinary account

### 1. Clone the repository
```bash
git clone https://github.com/MohitProg/AI-Resume-Builder
cd ai-resume-builder
```

### 2. Install dependencies

**Backend**
```bash
cd server
npm install
```

**Frontend**
```bash
cd client
npm install
```

### 3. Set up environment variables

Create a `.env` file inside `server/`:

```env
PORT=5000
DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

OPENAI_API_KEY=your_ai_provider_key
```

Create a `.env` file inside `client/`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 4. Run the app

**Backend**
```bash
cd server
npm run dev
```

**Frontend**
```bash
cd client
npm run dev
```

The app will be running at `http://localhost:5173` (or your configured Vite port), with the API served at `http://localhost:5000`.

---

## 📡 API Overview

| Method | Endpoint                  | Description                        |
|--------|----------------------------|-------------------------------------|
| POST   | `/api/resume/create`     | Generate a new resume (AI + PDF)   |
| GET    | `/api/resume/resume_history`| Get all resumes for the user       |
| GET    | `/api/resume/:id`           | Get a single resume by ID          |
| PUT    | `/api/resume/:id`           | Update resume details              |
| DELETE | `/api/resume/:id`           | Delete a resume                    |

*(Update this table to match your actual routes.)*

---

## 🧠 How It Works

1. User fills in personal details, education, experience, skills, and projects through the form.
2. Data is validated on the client using **Zod** schemas before submission.
3. The backend generates a resume using AI based on the provided data and custom prompt.
4. The resume is rendered into a PDF and uploaded to **Cloudinary**.
5. The resume's metadata (status, title, PDF URL) is saved to the database and shown in the user's **Resume History**, tracked in real time via **TanStack Query**.
6. Users can revisit any resume to **update** details or **regenerate** a fresh version.





## 👤 Author

Built by **Mohit Sharma** — [GitHub](https://github.com/MohitProg/AI-Resume-Builder) · [LinkedIn](https://www.linkedin.com/in/mohit-sharma-3251722a9/)
