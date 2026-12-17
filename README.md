# CodeAlpha FAQ Chatbot

**Intern:** Nithyasree P  
**Program:** CodeAlpha Python & Artificial Intelligence Internship  
**Task:** FAQ Chatbot Website

AlphaBot is a complete NLP FAQ chatbot project with a live Flask backend and an interactive React submission dashboard. It preprocesses questions, trains a TF-IDF vector model, calculates cosine similarity, and returns a category-aware answer or a fallback response.

## Screenshots

### Chatbot sandbox

![Chatbot sandbox](assets/chatbot-sandbox.png)

### Source code explorer

![Source code explorer](assets/source-code.png)

### Viva interview kit

![Viva interview kit](assets/viva-kit.png)

## Features

- 25 FAQ entries across Python, AI, NLP, Flask, Math, and Web Development
- Lowercase normalization and word tokenization
- English stopword removal and punctuation filtering
- TF-IDF vectorization with cosine similarity matching
- Confidence threshold and unknown-question fallback
- Category-aware chatbot filtering
- Responsive React chatbot and career submission dashboard
- Flask JSON chat API and health endpoint
- Source code viewer, viva kit, resume points, and troubleshooting guide

## Tech stack

| Area | Technology |
|---|---|
| Frontend showcase | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, Flask |
| NLP | TF-IDF, Cosine Similarity |
| Text preprocessing | Lowercase conversion, tokenization, stopword filtering |
| Icons and UI | Lucide React |

## Run the React showcase

Prerequisites: Node.js 18 or newer.

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Run the Flask chatbot

Prerequisites: Python 3.10 or newer.

```powershell
cd FAQ_Chatbot
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000`.

## API endpoints

### Health check

```text
GET /health
```

Example output:

```json
{
  "status": "ok",
  "faq_count": 25,
  "categories": ["AI", "Flask", "Math", "NLP", "Python", "Web Dev"]
}
```

### Chat

```text
POST /chat
Content-Type: application/json
```

Request:

```json
{
  "message": "What is TF-IDF?",
  "category": "NLP"
}
```

Response:

```json
{
  "answer": "TF-IDF stands for Term Frequency-Inverse Document Frequency...",
  "matched_question": "What is TF-IDF?",
  "confidence": 1.0,
  "category": "NLP"
}
```

Use `"category": "all"` to search the complete FAQ database.

## Project structure

```text
faq-chatbot-submission-portal/
├── assets/                 # README screenshots
├── src/                    # React submission dashboard
├── FAQ_Chatbot/            # Flask chatbot application
│   ├── app.py
│   ├── faq_data.py
│   ├── requirements.txt
│   ├── templates/
│   └── static/
├── package.json
└── README.md
```
