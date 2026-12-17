# CodeAlpha AI Internship - Task 2: NLP-Powered FAQ Chatbot

### Submitter: Nithyasree P
### Role: Python & Artificial Intelligence Intern
### Project Level: Intermediate

---

## Screenshots

| Chatbot sandbox | Source code explorer | Viva interview kit |
|---|---|---|
| ![Chatbot sandbox](../assets/chatbot-sandbox.png) | ![Source code explorer](../assets/source-code.png) | ![Viva interview kit](../assets/viva-kit.png) |

---

## 📌 Project Overview
This project is a modern, fully responsive **FAQ Chatbot Website** built as part of **CodeAlpha AI Internship Task 2**. It delivers a highly interactive chatbot assistant called **AlphaBot** capable of parsing user queries using **Natural Language Processing (NLP)** and retrieving the most relevant answers from a database of 25 structured technical FAQs.

Unlike hardcoded pattern-matching bots, **AlphaBot** leverages mathematical vector spaces:
1. **Text Preprocessing**: Converts queries to lowercase, tokenizes words, filters out common English stopwords, and eliminates punctuation.
2. **TF-IDF Vectorization (via Scikit-Learn)**: Translates clean texts into weighted word-importance arrays.
3. **Cosine Similarity**: Mathematically measures the angular proximity between the user's vector and the FAQ vectors to select the absolute best fit.
4. **Confidence Threshold & Fallback**: Returns a friendly fallback response if the highest match falls below `0.20` similarity, protecting against irrelevant text.

---

## 📂 Project Folder Structure
Ensure your physical submission directory is structured exactly as follows:

```text
FAQ_Chatbot/
│
├── app.py                 # Main Flask server containing NLP flow & similarities
├── faq_data.py            # Static data structures storing 25 structured FAQ items
├── requirements.txt       # Dependencies manifest (Flask, NLTK, Scikit-Learn, Numpy)
├── README.md              # Documentation index (This file)
│
├── templates/
│   └── index.html         # Conversation-centered responsive chatbot view
│
└── static/
    ├── style.css          # Premium stylesheet (Slate colors, chat bubbles, animations)
    └── script.js          # Handles client submits, visual loaders, resets, & clicks
```

---

## 🛠️ Step-by-Step Installation Commands

### 1. Prerequisite Checklist
Make sure you have **Python 3.8 or higher** installed on your workstation. Run the command below to verify:
```bash
python --version
```

### 2. Standard Setup Procedures
Open your terminal (CMD, PowerShell, or Bash) and execute the following steps in sequence:

```bash
# Line 1: Navigate into the project root directory
cd FAQ_Chatbot

# Line 2: Create an isolated self-contained virtual environment (venv)
python -m venv venv

# Line 3: Activate the virtual environment
# On Windows (cmd):
venv\Scripts\activate
# On Windows (PowerShell):
venv/Scripts/Activate.ps1
# On macOS / Linux:
source venv/bin/activate

# Line 4: Update the pip packaging manager
python -m pip install --upgrade pip

# Line 5: Install all required NLP/Web frameworks from requirements
pip install -r requirements.txt
```

---

## 🚀 Execution Instructions for Visual Studio Code (VS Code)

To successfully run and test this platform inside VS Code, follow these instructions:

1. **Open VS Code**: Start VS Code, select **File > Open Folder**, and pick the `/FAQ_Chatbot` folder to initialize the workspace.
2. **Launch Terminal**: Open the integrated terminal within VS Code by pressing ``Ctrl + ` `` (Backtick) or selecting **Terminal > New Terminal** from the upper utility toolbar.
3. **Activate Venv**: Run the appropriate activation command inside the terminal layout:
   - *Windows Command Prompt*: `venv\Scripts\activate`
   - *macOS/Linux Shell*: `source venv/bin/activate`
   - You should see `(venv)` prepended on your command prompt line, signifying successful activation.
4. **Boot Server**: Run the Flask app by executing:
   - `python app.py`
5. **Launch Browser**: The output console will show that the server is listening. Hold `Ctrl` and click the URL `http://127.0.0.1:5000/` in the panel logs, or copy and paste it into Chrome/Edge to load AlphaBot!

---

## 🔄 Project Workflow Explanation

```text
   [User types query in Web UI] ──> "What is tokenization?"
                 │
                 ▼
   [Flask App POSTs to /chat API]
                 │
                 ▼
   [NLP preprocessing via NLTK] ──> Lowercase converter
                                ──> Split string (Tokenization)
                                ──> Strips English stopwords & punctuation
                 │
                 ▼
   [TF-IDF vector representation] ──> Transforms preprocessed string into numerical weights
                 │
                 ▼
   [Cosine Similarity calculation] ──> Checks angle against 25 vectorized FAQs
                 │
                 ▼
   [Similarity Threshold check]
        ├── Confidence >= 0.20 ──> Returns high-confidence FAQ matching answer
        └── Confidence < 0.20  ──> Triggers friendly helpful fallback response
                 │
                 ▼
   [Web JS Client updates App UI] ──> Animates UI, removes loaders, appends styling bubble
```

---

## 📸 Expected Screen Output Descriptions
When grading or evaluating your CodeAlpha submission, reviewers will look for the following:

- **Primary Desktop Interface**: A professional, dual-pane split dashboard. The left pane is dark cobalt (#0f172a) presenting the submission metadata, tags, and category listings. The right pane is a clean slate background showcasing the conversation window.
- **Micro-Animations**: Custom loader animations with bouncing cobalt dots showing processing states during query transitions.
- **Bubble Chat Layout**: Right-aligned indigo bubbles for manual user submissions, alongside left-aligned crisp white cards with custom shadow profiles highlighting AlphaBot answers.
- **Dynamic Meta Indicators**: Every answer bubble displays a sub-bar carrying similarity scores (e.g., `Similarity: 0.95`) and category badges (e.g., `Category: NLP`) computed on the Flask side.
- **Responsive Sizing**: On narrower profiles or mobile viewports, the side info panel collapses gracefully, leaving the direct interactive chat interface active.

---

## 🎤 Submission Ready Viva Q&A Cheat-sheet

1. **Q: Why use TF-IDF over simple keyword match checking?**
   - *A*: Keyword check fails if a user adds extra descriptive words. TF-IDF calculates statistical weighting for words across the collection, giving higher importance to terms that are rare (e.g. "tokenization") and reducing importance of simple, common filler terms (e.g. "what", "is").

2. **Q: How does Cosine Similarity evaluate closeness?**
   - *A*: It measures the cosine of the angle between two multi-dimensional vectors in space. It doesn't look at coordinate distance, but rather the directional alignment of terms, returning a score between -1 and 1, where 1 means exact match orientation.

3. **Q: Why did you set a similarity threshold?**
   - *A*: Without a threshold, the vectorizer will *always* find a "closest match" index, even if the user typed random words like "biscuit recipe". The threshold blocks low-scoring matches and delivers a helpful fallback notice.

---

**Developed for submission to CodeAlpha Internship Evaluation Board.**
