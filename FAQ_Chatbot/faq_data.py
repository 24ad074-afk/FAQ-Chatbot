# faq_data.py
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
