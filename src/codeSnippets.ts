// codeSnippets.ts

export interface CodeFile {
  name: string;
  path: string;
  language: string;
  description: string;
  code: string;
}

export const codeFiles: CodeFile[] = [
  {
    name: "app.py",
    path: "FAQ_Chatbot/app.py",
    language: "python",
    description: "Main Flask backend controller containing Flask routes, NLTK-based cleaning pipeline, TF-IDF mapping, and Cosine similarity math.",
    code: `# app.py
"""
CodeAlpha AI Internship - Task 2: FAQ Chatbot Website
Main Backend Application built with Flask, NLTK, and Scikit-Learn.

This script implements:
1. Web server initialization via Flask.
2. Natural Language Processing (NLP) text preprocessing (lowercase, tokenization, stopword removal).
3. Numerical representation of text with TF-IDF Vectorization.
4. Cosine similarity calculations to retrieve the best FAQ response.
5. Friendly fallback response for queries below a specific similarity threshold.
"""

from flask import Flask, render_template, request, jsonify
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import string
import os

# Import our customized FAQ dataset
from faq_data import FAQS

# Initialize Flask application
app = Flask(__name__)

# --- NLTK Resource Setup ---
# Automatically download essential NLTK resources needed for text preprocessing.
# This prevents crashes during local environment execution in VS Code.
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

# Retrieve English stopwords and punctuation list
STOPWORDS = set(stopwords.words('english'))
PUNCTUATION = set(string.punctuation)


def preprocess_text(text):
    """
    Cleans and preprocesses raw text using Natural Language Processing (NLP) standards:
    1. Converts text to lowercase to ensure case-insensitivity.
    2. Tokenizes the string into individual words.
    3. Removes common English stopwords (e.g., "what", "is", "a", "the").
    4. Removes punctuation marks and symbols.
    
    Args:
        text (str): The raw input sentence/question.
        
    Returns:
        str: A clean space-separated string of processed tokens.
    """
    if not text:
        return ""
    
    # Step 1: Lowercase conversion
    text_lower = text.lower()
    
    # Step 2: Tokenization (splitting into words)
    tokens = word_tokenize(text_lower)
    
    # Step 3 & 4: Filter out stopwords and punctuation
    cleaned_tokens = [
        token for token in tokens 
        if token not in STOPWORDS and token not in PUNCTUATION
    ]
    
    # Rejoin tokens into a single clean string for TF-IDF Vectorizer
    return " ".join(cleaned_tokens)


# --- Initialize and Train TF-IDF Vectorizer ---
# 1. Extract all questions from the FAQ dataset
faq_questions = [faq["question"] for faq in FAQS]

# 2. Preprocess all FAQ questions for maximum accuracy
preprocessed_faqs = [preprocess_text(q) for q in faq_questions]

# 3. Create the TF-IDF Vectorizer instance
vectorizer = TfidfVectorizer()

# 4. Fit and transform the preprocessed FAQ questions into a TF-IDF matrix
tfidf_matrix = vectorizer.fit_transform(preprocessed_faqs)


@app.route('/')
def home():
    """Renders the main FAQ Chatbot chatbot-style web interface."""
    return render_template('index.html')


@app.route('/chat', methods=['POST'])
def chat():
    """
    API endpoint that accepts user questions, calculates cosine similarity 
    against pre-processed FAQs, and returns the highest matching response.
    """
    try:
        # Step 1: Extract the message from the request body
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({"answer": "Error: Missing 'message' key.", "confidence": 0.0}), 400
            
        user_query = data['message'].strip()
        
        # Guard against empty messages
        if len(user_query) == 0:
            return jsonify({
                "answer": "Please ask me an actual question! I am ready to help.",
                "matched_question": None,
                "confidence": 0.0,
                "category": None
            })

        # Step 2: Preprocess the incoming user query
        processed_query = preprocess_text(user_query)
        
        # Step 3: Vectorize the user query using our fitted TF-IDF Vectorizer
        query_vector = vectorizer.transform([processed_query])
        
        # Step 4: Compute the Cosine Similarity between user query vector and FAQ matrix
        similarities = cosine_similarity(query_vector, tfidf_matrix).flatten()
        
        # Step 5: Find the index of the best matching FAQ item
        best_match_idx = similarities.argsort()[-1]
        best_confidence = float(similarities[best_match_idx])
        
        # Define a reasonable threshold (0.2) to distinguish unknown questions
        CONFIDENCE_THRESHOLD = 0.20
        
        if best_confidence >= CONFIDENCE_THRESHOLD:
            # Succesfully matched an FAQ
            matched_faq = FAQS[best_match_idx]
            return jsonify({
                "answer": matched_faq["answer"],
                "matched_question": matched_faq["question"],
                "confidence": round(best_confidence, 3),
                "category": matched_faq["category"]
            })
        else:
            # Fallback handler for queries below the threshold
            fallback_response = (
                "I'm sorry, I couldn't find a direct answer to that in my FAQ database. "
                "You can try asking 'What is Python?', 'What is Machine Learning?', "
                "or 'Explain TF-IDF'."
            )
            return jsonify({
                "answer": fallback_response,
                "matched_question": None,
                "confidence": round(best_confidence, 3),
                "category": "Unknown"
            })
            
    except Exception as e:
        # Catch unexpected errors to keep the bot interface stable
        return jsonify({
            "answer": f"An error occurred on the server while analyzing your query: {str(e)}",
            "matched_question": None,
            "confidence": 0.0,
            "category": "Error"
        }), 500


if __name__ == '__main__':
    # Run server locally on standard port 5000 for local dev
    print("CodeAlpha FAQ Chatbot Server starting up...")
    app.run(host='0.0.0.0', port=5000, debug=True)
`
  },
  {
    name: "faq_data.py",
    path: "FAQ_Chatbot/faq_data.py",
    language: "python",
    description: "Database dictionary comprising 25 specialized questions, categorization tags, and expert answers serving as Alpharobot's knowledge corpus.",
    code: `# faq_data.py
"""
FAQ Data Store - Knowledge Base
This module stores the FAQ dataset for the CodeAlpha AI Internship Chatbot project.
Each FAQ consists of:
  - 'id': A unique identifier
  - 'question': The target question that the chatbot matches against
  - 'answer': The professional, informative answer returned to the user
  - 'category': The classification category (e.g., Python, AI, NLP, Flask)
"""

FAQS = [
    {
        "id": 1,
        "question": "What is Python?",
        "answer": "Python is a high-level, interpreted programming language known for its simplicity, readability, and versatile libraries. It is widely used in web development, data science, automation, and Artificial Intelligence (AI).",
        "category": "Python"
    },
    {
        "id": 2,
        "question": "How do I install libraries in Python?",
        "answer": "You can install Python libraries using pip, which is the default package installer for Python. For example, run 'pip install numpy' or 'pip install -r requirements.txt' in your terminal or command prompt.",
        "category": "Python"
    },
    {
        "id": 3,
        "question": "What is Artificial Intelligence (AI)?",
        "answer": "Artificial Intelligence is a branch of computer science focused on creating systems capable of performing tasks that typically require human intelligence, such as visual perception, speech recognition, decision-making, and translation.",
        "category": "AI"
    },
    {
        "id": 4,
        "question": "What is Machine Learning?",
        "answer": "Machine Learning (ML) is a subset of Artificial Intelligence (AI) that enables computer systems to learn from data and improve their performance over time without being explicitly programmed with rules.",
        "category": "AI"
    },
    {
        "id": 5,
        "question": "What is Deep Learning?",
        "answer": "Deep Learning is a specialized subfield of Machine Learning based on Artificial Neural Networks with multiple layers (deep neural networks) designed to mimic human brain structures and extract hierarchical features.",
        "category": "AI"
    },
    {
        "id": 6,
        "question": "How do I convert a string to lowercase in Python?",
        "answer": "In Python, you can convert a string to lowercase using the .lower() string helper function. For example: 'MY STRING'.lower() outputs 'my string'. This is essential during text preprocessing.",
        "category": "Python"
    },
    {
        "id": 7,
        "question": "What is NLTK?",
        "answer": "NLTK (Natural Language Toolkit) is a leading open-source platform for building Python programs to work with human language data (Natural Language Processing or NLP). It provides easy-to-use interfaces to over 50 corpora and lexical resources.",
        "category": "NLP"
    },
    {
        "id": 8,
        "question": "What is tokenization?",
        "answer": "Tokenization is the natural language processing workflow of breaking down a block of text into smaller individual units called tokens, such as dividing a sentence into individual words or a paragraph into sentences.",
        "category": "NLP"
    },
    {
        "id": 9,
        "question": "What are stopwords?",
        "answer": "Stopwords are common words (like 'is', 'the', 'and', 'in') that are often filtered out during natural language preprocessing because they run frequently but carry little unique semantic meaning for similarity matching.",
        "category": "NLP"
    },
    {
        "id": 10,
        "question": "What is TF-IDF?",
        "answer": "TF-IDF stands for Term Frequency-Inverse Document Frequency. It is a mathematical statistic that measures how important a word is to a document relative to a collection of documents (corpus) to weight rare terms higher.",
        "category": "NLP"
    },
    {
        "id": 11,
        "question": "What is Cosine Similarity?",
        "answer": "Cosine Similarity is a metric used to measure how similar two vectors are. It computes the cosine of the angle between two multi-dimensional vectors, ranging from -1 to 1 (with 1 indicating identical orientation or direction).",
        "category": "Math"
    },
    {
        "id": 12,
        "question": "What is a chatbot?",
        "answer": "A chatbot is a software application designed to simulate human conversation through text or voice interactions, ranging from simple keyword matchers to sophisticated generative AI models.",
        "category": "AI"
    },
    {
        "id": 13,
        "question": "What is Flask?",
        "answer": "Flask is a lightweight and flexible micro web framework written in Python. It is excellent for beginners to build quick web API backends and small-to-medium web applications due to its minimal boilerplate.",
        "category": "Flask"
    },
    {
        "id": 14,
        "question": "How do I run a Flask application?",
        "answer": "To run a Flask application, you execute 'python app.py' in your terminal. By default, Flask starts a local development server on host http://127.0.0.1:5000/ which handles incoming web requests.",
        "category": "Flask"
    },
    {
        "id": 15,
        "question": "What is local state in React?",
        "answer": "React local state is a built-in object that allows components to create, store, and manage their own dynamic data across updates using the 'useState' hook.",
        "category": "Web Dev"
    },
    {
        "id": 16,
        "question": "How does a TF-IDF Chatbot work?",
        "answer": "It preprocesses the FAQs and the user's live query into clean tokens, transforms them into numerical vectors using a TF-IDF Vectorizer, and then uses Cosine Similarity to compare the user query against the database of FAQs.",
        "category": "NLP"
    },
    {
        "id": 17,
        "question": "What is Natural Language Processing (NLP)?",
        "answer": "Natural Language Processing (NLP) is a field of computer science and artificial intelligence that gives computers the ability to understand, interpret, manipulate, and generate human languages.",
        "category": "NLP"
    },
    {
        "id": 18,
        "question": "How do we handle unknown user questions in a chatbot?",
        "answer": "By setting a similarity threshold (e.g., 0.15 to 0.30). If the top cosine similarity score between the user query and the target FAQs falls below this threshold, the chatbot responds with a friendly fallback message.",
        "category": "AI"
    },
    {
        "id": 19,
        "question": "How do you do text preprocessing in Python?",
        "answer": "Typical preprocessing involves five steps: 1. Convert to lowercase; 2. Tokenize text into words; 3. Remove punctuation and special characters; 4. Filter out stopwords using NLTK; 5. Apply stemming or lemmatization.",
        "category": "NLP"
    },
    {
        "id": 20,
        "question": "What is scikit-learn?",
        "answer": "Scikit-Learn (sklearn) is a popular open-source machine learning library for Python. It features various classification, regression, clustering, and utility algorithms, including the TfidfVectorizer and Cosine Similarity functions.",
        "category": "AI"
    },
    {
        "id": 21,
        "question": "What is a virtual environment in Python?",
        "answer": "A virtual environment (venv) is an isolated folder environment that lets you install specific versions of packages for a python project without messing with the global OS-level environment.",
        "category": "Python"
    },
    {
        "id": 22,
        "question": "What are the common HTTP methods used in Flask?",
        "answer": "The most common are GET (for fetching data or rendering pages) and POST (for submitting user inputs, such as sending a text query to the FAQ chatbot API).",
        "category": "Flask"
    },
    {
        "id": 23,
        "question": "Why is NLTK preferred for beginner chatbots?",
        "answer": "NLTK is excellent because it is intuitive, well-documented, and lightweight. It provides pre-installed stopwords and basic tokenizers that make text cleaning extremely simple for entry-level tasks.",
        "category": "NLP"
    },
    {
        "id": 24,
        "question": "How to structure an HTML page for chatbot UI?",
        "answer": "It is structured with a central messaging panel, an adaptive header, a scrollable main viewport for displaying conversational bubbles (user/bot), and an input area with a text field and button for message submits.",
        "category": "Web Dev"
    },
    {
        "id": 25,
        "question": "What does a similarity threshold do?",
        "answer": "The threshold prevents the bot from giving incorrect, highly unconfident answers. If the similarities of all FAQ questions are very low, the threshold triggers the fallback handler to explain it doesn't understand.",
        "category": "NLP"
    }
]
`
  },
  {
    name: "requirements.txt",
    path: "FAQ_Chatbot/requirements.txt",
    language: "text",
    description: "System packages listing library dependencies such as Flask microframework, Natural Language Toolkit parser, and Scikit-Learn data science suite.",
    code: `Flask>=3.0.0
nltk>=3.8.1
scikit-learn>=1.3.0
numpy>=1.24.0
`
  },
  {
    name: "index.html",
    path: "FAQ_Chatbot/templates/index.html",
    language: "html",
    description: "Sleek frontend HTML layout featuring sidebar widgets (category items and tags), message history, typing animations, and suggestion chips.",
    code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI FAQ Chatbot - CodeAlpha Internship Task 2</title>
    <!-- Google Fonts for professional Inter typography -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons for modern aesthetic indicators -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <!-- Link to our static stylesheet -->
    <link rel="stylesheet" href="/static/style.css">
</head>
<body>
    <div class="app-container">
        <!-- Sidebar: Displays internship info, stats, and question tags -->
        <aside class="sidebar">
            <div class="sidebar-header">
                <div class="internship-badge">Task 2 - Intermediate</div>
                <div class="logo">
                    <i class="fa-solid fa-brain logo-icon"></i>
                    <h2>CodeAlpha AI</h2>
                </div>
                <p class="project-title">FAQ Chatbot Platform</p>
            </div>
            
            <div class="sidebar-content">
                <div class="sidebar-section">
                    <h3><i class="fa-solid fa-folder-open"></i> FAQ Categories</h3>
                    <ul class="categories-list">
                        <li class="category-item active" data-category="all">
                            <span class="dot text-indigo">●</span> All Topics <span class="badge">25</span>
                        </li>
                        <li class="category-item" data-category="Python">
                            <span class="dot text-emerald">●</span> Python Basics <span class="badge">5</span>
                        </li>
                        <li class="category-item" data-category="AI">
                            <span class="dot text-amber">●</span> Artificial Intelligence <span class="badge">5</span>
                        </li>
                        <li class="category-item" data-category="NLP">
                            <span class="dot text-rose">●</span> Natural Language <span class="badge">8</span>
                        </li>
                        <li class="category-item" data-category="Flask">
                            <span class="dot text-violet">●</span> Flask Framework <span class="badge">3</span>
                        </li>
                        <li class="category-item" data-category="Math">
                            <span class="dot text-sky">●</span> Mathematics & ML <span class="badge">2</span>
                        </li>
                    </ul>
                </div>
                
                <div class="sidebar-section tech-stack">
                    <h3><i class="fa-solid fa-code"></i> Backend Stack</h3>
                    <div class="tags">
                        <span class="tag"><i class="fab fa-python"></i> Python 3</span>
                        <span class="tag"><i class="fas fa-leaf"></i> Flask</span>
                        <span class="tag"><i class="fas fa-network-wired"></i> NLTK</span>
                        <span class="tag"><i class="fas fa-chart-line"></i> TF-IDF</span>
                        <span class="tag"><i class="fas fa-compass"></i> Cosine Similarity</span>
                        <span class="tag"><i class="fas fa-microchip"></i> Scikit-Learn</span>
                    </div>
                </div>
                
                <div class="sidebar-footer">
                    <p class="author">Submitter: <strong>Nithyasree P</strong></p>
                    <p class="role">Python & AI Intern</p>
                </div>
            </div>
        </aside>

        <!-- Main Chat Area -->
        <main class="chat-area">
            <header class="chat-header">
                <div class="bot-info">
                    <div class="bot-avatar">
                        <i class="fa-solid fa-robot"></i>
                        <span class="status-indicator"></span>
                    </div>
                    <div>
                        <h1>AlphaBot</h1>
                        <p class="subtitle">NLP-Powered Assistant • Online</p>
                    </div>
                </div>
                <!-- Chat actions -->
                <div class="header-actions">
                    <button id="clear-chat-btn" title="Clear Conversation" class="action-btn">
                        <i class="fa-solid fa-trash-can"></i> Clear Chat
                    </button>
                </div>
            </header>

            <!-- Chat message logs -->
            <div id="chat-messages" class="chat-messages">
                <!-- Initial Welcome Message from Admin/Bot -->
                <div class="message bot-message fade-in">
                    <div class="message-avatar">
                        <i class="fa-solid fa-robot"></i>
                    </div>
                    <div class="message-bubble">
                        <div class="message-header">
                            <span class="sender-name">AlphaBot</span>
                            <span class="message-time" id="welcome-time">09:00 AM</span>
                        </div>
                        <p>Hello! I am <strong>AlphaBot</strong>, your intelligent CodeAlpha assistant. I understand queries using <strong>TF-IDF Vectorization</strong> and <strong>Cosine Similarity</strong> on top of custom <strong>NLTK NLP preprocessing</strong>.</p>
                        <p>Ask me anything regarding Python programming, NLP tokenization, stopwords, TF-IDF vector models, or Flask operations!</p>
                    </div>
                </div>
            </div>

            <!-- Loading Spinner (Hidden by default, triggered on network submits) -->
            <div id="chat-loading" class="chat-loading-placeholder hidden">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <p>AlphaBot is computation-matching similarity...</p>
            </div>

            <!-- Predefined interactive chips grid -->
            <div class="suggestions-container">
                <p class="suggestions-label"><i class="fa-regular fa-lightbulb"></i> Try asking these queries:</p>
                <div id="suggestions-grid" class="suggestions-grid">
                    <button class="suggest-chip">What is Python?</button>
                    <button class="suggest-chip">What is Tokenization?</button>
                    <button class="suggest-chip">Explain TF-IDF</button>
                    <button class="suggest-chip">How does Flask work?</button>
                </div>
            </div>

            <!-- Chat inputs footer -->
            <footer class="chat-footer">
                <form id="chat-form" class="chat-input-container">
                    <input 
                        type="text" 
                        id="user-input" 
                        placeholder="Type your question here (e.g., How does TF-IDF chatbot calculate similarity?)..." 
                        required 
                        autocomplete="off"
                        maxlength="150"
                    />
                    <button type="submit" class="send-btn" id="send-button" title="Send message">
                        <i class="fa-solid fa-paper-plane"></i>
                    </button>
                </form>
            </footer>
        </main>
    </div>

    <!-- Script references -->
    <script src="/static/script.js"></script>
</body>
</html>
`
  },
  {
    name: "style.css",
    path: "FAQ_Chatbot/static/style.css",
    language: "css",
    description: "CSS stylesheet containing modern dark-cobalt and ice-white elements, smooth transition animations, and chat-bubble alignments.",
    code: `/* style.css */
:root {
    --bg-primary: #f8fafc;
    --sidebar-bg: #0f172a;
    --sidebar-text: #94a3b8;
    --sidebar-text-active: #ffffff;
    --card-bg: #ffffff;
    --border-color: #e2e8f0;
    
    /* Elegant Accents */
    --accent-indigo: #6366f1;
    --accent-indigo-hover: #4f46e5;
    --accent-emerald: #10b981;
    --accent-sky: #0ea5e9;
    --accent-rose: #f43f5e;
    
    /* Text Globals */
    --text-main: #1e293b;
    --text-muted: #64748b;
    --user-bubble-bg: #4f46e5;
    --user-bubble-text: #ffffff;
    
    /* Shadows */
    --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
    --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background-color: var(--bg-primary);
    color: var(--text-main);
    overflow: hidden;
    height: 100vh;
    display: flex;
}

.app-container {
    display: flex;
    width: 100vw;
    height: 100vh;
}

.sidebar {
    width: 320px;
    background-color: var(--sidebar-bg);
    color: var(--sidebar-text-active);
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255, 255, 255, 0.08);
    flex-shrink: 0;
}

.sidebar-header {
    padding: 24px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.internship-badge {
    display: inline-block;
    background-color: rgba(99, 102, 241, 0.2);
    color: #a5b4fc;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 9999px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 12px;
}

.logo {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 4px;
}

.logo-icon {
    font-size: 24px;
    color: var(--accent-indigo);
}

.logo h2 {
    font-size: 20px;
    font-weight: 700;
    letter-spacing: -0.02em;
}

.project-title {
    color: var(--sidebar-text);
    font-size: 13px;
}

.sidebar-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 28px;
}

.categories-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.category-item {
    font-size: 14px;
    padding: 10px 12px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: all 0.2s ease;
    color: var(--sidebar-text);
}

.category-item:hover {
    background-color: rgba(255, 255, 255, 0.05);
    color: var(--sidebar-text-active);
}

.category-item.active {
    background-color: var(--accent-indigo);
    color: var(--sidebar-text-active);
    font-weight: 500;
}

.dot {
    margin-right: 4px;
    font-size: 10px;
}

.text-indigo { color: #818cf8; }
.text-emerald { color: #34d399; }
.text-amber { color: #fbbf24; }
.text-rose { color: #fb7185; }
.text-violet { color: #c084fc; }
.text-sky { color: #38bdf8; }

.badge {
    font-size: 11px;
    background-color: rgba(255, 255, 255, 0.1);
    color: var(--sidebar-text);
    padding: 2px 6px;
    border-radius: 99px;
}

.category-item.active .badge {
    background-color: rgba(255, 255, 255, 0.24);
    color: var(--sidebar-text-active);
}

.tech-stack .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.tag {
    font-size: 11px;
    background-color: rgba(255, 255, 255, 0.05);
    color: var(--sidebar-text);
    padding: 6px 10px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.04);
}

.sidebar-footer {
    padding: 16px 24px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    background-color: rgba(0, 0, 0, 0.15);
}

.sidebar-footer .author {
    font-size: 13px;
}

.sidebar-footer .role {
    font-size: 11px;
    color: var(--sidebar-text);
    margin-top: 2px;
}

.chat-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    background-color: var(--bg-primary);
    position: relative;
}

.chat-header {
    height: 72px;
    border-bottom: 1px solid var(--border-color);
    background-color: var(--card-bg);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: var(--shadow-sm);
    z-index: 10;
}

.bot-info {
    display: flex;
    align-items: center;
    gap: 12px;
}

.bot-avatar {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background-color: rgba(99, 102, 241, 0.1);
    color: var(--accent-indigo);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    position: relative;
}

.status-indicator {
    content: '';
    position: absolute;
    bottom: -1px;
    right: -1px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background-color: var(--accent-emerald);
    border: 2px solid var(--card-bg);
}

.bot-info h1 {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-main);
}

.bot-info .subtitle {
    font-size: 12px;
    color: var(--text-muted);
}

.action-btn {
    background: none;
    border: 1px solid var(--border-color);
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-main);
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    background-color: var(--card-bg);
    transition: all 0.15s ease;
}

.action-btn:hover {
    background-color: #f1f5f9;
    color: var(--accent-rose);
    border-color: #fca5a5;
}

.chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.message {
    display: flex;
    gap: 12px;
    max-width: 80%;
}

.message-avatar {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    flex-shrink: 0;
}

.bot-message {
    align-self: flex-start;
}

.bot-message .message-avatar {
    background-color: rgba(99, 102, 241, 0.1);
    color: var(--accent-indigo);
}

.user-message {
    align-self: flex-end;
    flex-direction: row-reverse;
}

.user-message .message-avatar {
    background-color: rgba(79, 70, 229, 0.1);
    color: var(--accent-indigo);
}

.message-bubble {
    border-radius: 16px;
    padding: 12px 16px;
    box-shadow: var(--shadow-sm);
    line-height: 1.5;
    font-size: 14px;
}

.bot-message .message-bubble {
    background-color: var(--card-bg);
    color: var(--text-main);
    border: 1px solid var(--border-color);
    border-top-left-radius: 2px;
}

.user-message .message-bubble {
    background-color: var(--user-bubble-bg);
    color: var(--user-bubble-text);
    border-top-right-radius: 2px;
}

.message-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
    font-size: 11px;
}

.bot-message .sender-name {
    font-weight: 600;
    color: var(--text-main);
}

.user-message .sender-name {
    font-weight: 600;
    color: #e0f2fe;
}

.bot-message .message-time {
    color: var(--text-muted);
}

.user-message .message-time {
    color: #c7d2fe;
}

.message-bubble p {
    margin-bottom: 8px;
}

.message-bubble p:last-child {
    margin-bottom: 0;
}

.meta-pills {
    display: flex;
    gap: 6px;
    margin-top: 8px;
    flex-wrap: wrap;
}

.meta-pill {
    font-size: 11px;
    padding: 3px 8px;
    border-radius: 99px;
    font-weight: 500;
    font-family: 'JetBrains Mono', monospace;
}

.meta-pill.confidence-high {
    background-color: rgba(16, 185, 129, 0.1);
    color: var(--accent-emerald);
}

.meta-pill.confidence-low {
    background-color: rgba(244, 63, 94, 0.1);
    color: var(--accent-rose);
}

.meta-pill.category-tag {
    background-color: #f1f5f9;
    color: var(--text-muted);
    border: 1px solid var(--border-color);
}

.checkmark {
    margin-left: 4px;
    color: #38bdf8;
    font-size: 11px;
}

.suggestions-container {
    padding: 12px 24px;
    border-top: 1px solid var(--border-color);
    background-color: var(--card-bg);
}

.suggestions-label {
    font-size: 12px;
    color: var(--text-muted);
    font-weight: 500;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 4px;
}

.suggestions-grid {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
}

.suggest-chip {
    background-color: #f8fafc;
    border: 1px solid var(--border-color);
    color: var(--text-main);
    padding: 8px 14px;
    font-size: 12.5px;
    border-radius: 99px;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.15s ease;
    font-weight: 500;
}

.suggest-chip:hover {
    background-color: rgba(99, 102, 241, 0.05);
    border-color: rgba(99, 102, 241, 0.4);
    color: var(--accent-indigo);
    transform: translateY(-1px);
}

.chat-footer {
    padding: 16px 24px 24px 24px;
    background-color: var(--card-bg);
    border-top: 1px solid var(--border-color);
}

.chat-input-container {
    display: flex;
    gap: 12px;
    background-color: #f8fafc;
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 6px;
    align-items: center;
    transition: all 0.2s ease;
}

.chat-input-container:focus-within {
    border-color: var(--accent-indigo);
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
    background-color: #ffffff;
}

#user-input {
    flex: 1;
    border: none;
    background: none;
    padding: 10px 14px;
    font-size: 14.5px;
    outline: none;
    color: var(--text-main);
    width: 100%;
}

.send-btn {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background-color: var(--user-bubble-bg);
    color: var(--user-bubble-text);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    transition: all 0.15s ease;
}

.send-btn:hover {
    background-color: var(--accent-indigo-hover);
    transform: scale(1.02);
}

.chat-loading-placeholder {
    align-self: flex-start;
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 4px 24px;
    font-size: 12.5px;
    color: var(--text-muted);
}

.typing-indicator {
    display: flex;
    align-items: center;
    gap: 3px;
    height: 18px;
}

.typing-indicator span {
    display: inline-block;
    width: 8px;
    height: 8px;
    background-color: var(--accent-indigo);
    border-radius: 50%;
    animation: bounce 1.4s infinite alternate;
}

.typing-indicator span:nth-child(2) {
    animation-delay: 0.2s;
    opacity: 0.75;
}

.typing-indicator span:nth-child(3) {
    animation-delay: 0.4s;
    opacity: 0.5;
}

@keyframes bounce {
    0% { transform: translateY(0); }
    100% { transform: translateY(-7px); }
}

.hidden {
    display: none !important;
}

.fade-in {
    animation: fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
`
  },
  {
    name: "script.js",
    path: "FAQ_Chatbot/static/script.js",
    language: "javascript",
    description: "Client-side scripting managing text retrieval, loading toggles, quick clicks for suggested boxes, and active elements.",
    code: `// script.js
document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');
    const chatLoading = document.getElementById('chat-loading');
    const clearChatBtn = document.getElementById('clear-chat-btn');
    const welcomeTime = document.getElementById('welcome-time');
    const suggestionChips = document.querySelectorAll('.suggest-chip');

    function getFormattedTime() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return \`\${hours.toString().padStart(2, '0')}:\${minutes} \${ampm}\`;
    }

    if (welcomeTime) {
        welcomeTime.textContent = getFormattedTime();
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function appendMessage(sender, text, metadata = null) {
        const timeStr = getFormattedTime();
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', \`\${sender}-message\`, 'fade-in');

        if (sender === 'user') {
            messageDiv.innerHTML = \`
                <div class="message-avatar">
                    <i class="fa-solid fa-circle-user"></i>
                </div>
                <div class="message-bubble">
                    <div class="message-header">
                        <span class="sender-name">You</span>
                        <span class="message-time">\${timeStr} <i class="fa-solid fa-check-double checkmark"></i></span>
                    </div>
                    <p>\${escapeHTML(text)}</p>
                </div>
            \`;
        } else {
            let metadataHTML = '';
            if (metadata) {
                const confidence = metadata.confidence || 0;
                const category = metadata.category || '';
                const confidenceClass = confidence >= 0.5 ? 'confidence-high' : 'confidence-low';
                
                metadataHTML = \`
                    <div class="meta-pills">
                        <span class="meta-pill \${confidenceClass}">
                            <i class="fa-solid fa-chart-bar"></i> Similarity: \${confidence}
                        </span>
                        \${category ? \`
                        <span class="meta-pill category-tag">
                            <i class="fa-solid fa-tag"></i> \${category}
                        </span>\` : ''}
                    </div>
                \`;
            }

            messageDiv.innerHTML = \`
                <div class="message-avatar">
                    <i class="fa-solid fa-robot"></i>
                </div>
                <div class="message-bubble">
                    <div class="message-header">
                        <span class="sender-name">AlphaBot</span>
                        <span class="message-time">\${timeStr}</span>
                    </div>
                    <div>\${text}</div>
                    \${metadataHTML}
                </div>
            \`;
        }

        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    async function handleQuerySubmit(rawMessage) {
        const query = rawMessage.trim();
        if (!query) return;

        appendMessage('user', query);
        userInput.value = '';

        chatLoading.classList.remove('hidden');
        scrollToBottom();

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: query }),
            });

            if (!response.ok) {
                throw new Error(\`HTTP Error status \${response.status}\`);
            }

            const data = await response.json();

            setTimeout(() => {
                chatLoading.classList.add('hidden');
                appendMessage('bot', data.answer, {
                    confidence: data.confidence,
                    category: data.category
                });
            }, 450);

        } catch (error) {
            console.error('Chat error:', error);
            setTimeout(() => {
                chatLoading.classList.add('hidden');
                appendMessage('bot', \`<span class="text-rose">Oops, backend interface failure. Check app.py running state! Error: \${error.message}</span>\`);
            }, 450);
        }
    }

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = userInput.value;
        handleQuerySubmit(text);
    });

    clearChatBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear your current conversation history?")) {
            const initialWelcome = chatMessages.firstElementChild;
            chatMessages.innerHTML = '';
            if (initialWelcome) {
                chatMessages.appendChild(initialWelcome);
                welcomeTime.textContent = getFormattedTime();
            }
            scrollToBottom();
        }
    });

    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const chosenText = chip.textContent;
            handleQuerySubmit(chosenText);
        });
    });
});
`
  }
];
