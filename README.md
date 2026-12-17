<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# CodeAlpha FAQ Chatbot

An NLP-based FAQ chatbot submission with an interactive React showcase and a complete Flask backend.

## React showcase

Prerequisites: Node.js 18+

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Flask chatbot

Prerequisites: Python 3.10+

```powershell
cd FAQ_Chatbot
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000`. The API health check is available at `http://127.0.0.1:5000/health`.

## Chat API

Send a JSON POST request to `/chat`:

```json
{
  "message": "What is TF-IDF?",
  "category": "NLP"
}
```

Use `"category": "all"` to search the full FAQ dataset.
