# DeepSearch

**[Open the live demo](https://deepsearch-vaibhav.onrender.com/)** · [Explore the research graph](BACKEND/graph.js) · [Run locally](#run-locally)

DeepSearch is a research assistant that can search the web, read a page from a URL, and turn its findings into a Markdown answer. Gemini decides when it needs more evidence. LangGraph routes each tool request and returns the results to the model.

## Try it

Open the demo and paste one of these prompts.

> Compare LangGraph and a linear LangChain pipeline for a research assistant that may need a second search. Give one example where each works best and link to the official docs.

> Read https://render.com/docs/free and explain what a recruiter might experience when opening a project hosted on a free web service. Link to the relevant section.

The free demo may take a moment to wake up after inactivity. Open the source links to check important claims.

## How a question becomes an answer

```mermaid
flowchart TD
    A[Question in React] --> B[Express validates the request]
    B --> C[Gemini reviews the messages]
    C --> D{Tool requested?}
    D -->|Yes| E[LangGraph runs web search or URL extraction]
    E -->|Results| C
    D -->|No| F[React displays the Markdown answer]
```

- **Search** uses [Ateve web search](BACKEND/tools/webSearchtool.js) with SafeSearch enabled and up to 10 results per call.
- **URL extraction** uses [Ateve fetch](BACKEND/tools/fetchTool.js) to read a specific page.
- **Chat history** and theme preferences stay in [browser local storage](FRONTEND/src/lib/storage.js). Each request sends only the current question, so include any context needed for a follow-up.

## Run locally

Use Node.js 22, npm, Git, and API keys for Google Gemini and Ateve.

### 1. Clone and install

```bash
git clone https://github.com/Vaibhav374/-DeepSearch-AI-AGENT.git deepsearch
cd deepsearch
npm --prefix BACKEND ci
npm --prefix FRONTEND ci
```

### 2. Configure the backend

Create `BACKEND/.env` and replace the two placeholders with your own keys. Keep this file out of Git.

```dotenv
PORT=8000
GOOGLE_API_KEY=your_google_api_key
ATEVE_API_KEY=your_ateve_api_key
```

### 3. Start both servers

Run each command in a separate terminal from the repository root.

**Terminal 1 — Express and LangGraph**

```bash
npm --prefix BACKEND run dev
```

**Terminal 2 — React and Vite**

```bash
npm --prefix FRONTEND run dev
```

Open [localhost:5173](http://localhost:5173). The [Vite proxy](FRONTEND/vite.config.js) forwards requests from `/api` to Express on port `8000`.

### 4. Test a request

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"query":"Search for the official LangGraph documentation and include a source link."}'
```

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Check that Express is running. |
| `GET /api/health` | Check whether both API keys are present. A successful response does not validate the keys. |
| `POST /api/chat` | Submit a JSON object with a `query` of up to 4,000 characters. Returns the final message content. |

If the app reports **API Offline**, check the backend terminal and confirm that `BACKEND/.env` uses port `8000`. If a request returns `429`, wait before retrying. The public demo shares a request limit across visitors.

## Deployment

One Render web service hosts both the React frontend and Express API. The build runs from the repository root, and Express serves the files in `FRONTEND/dist`.

| Render setting | Value |
| --- | --- |
| Build command | `npm --prefix BACKEND ci && npm --prefix FRONTEND ci --include=dev && npm --prefix FRONTEND run build` |
| Start command | `node BACKEND/index.js` |
| Health check | `/health` |
| Server environment | `GOOGLE_API_KEY` and `ATEVE_API_KEY` |

## Author

[Vaibhav Gupta](https://github.com/Vaibhav374)
