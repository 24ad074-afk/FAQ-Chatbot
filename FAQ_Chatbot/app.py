# app.py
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
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import string
import re

# Import our customized FAQ dataset
from faq_data import FAQS

# Initialize Flask application
app = Flask(__name__)

# --- Preprocessing resources ---
# A small standard English stopword set keeps startup fast and deterministic.
STOPWORDS = {
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'she', 'it', 'they',
    'this', 'that', 'these', 'those', 'a', 'an', 'the', 'and', 'or', 'but',
    'if', 'because', 'as', 'at', 'by', 'for', 'with', 'about', 'to', 'from',
    'of', 'in', 'on', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'do', 'does', 'did', 'doing', 'have', 'has', 'had', 'having', 'what',
    'which', 'who', 'when', 'where', 'why', 'how', 'can', 'could', 'will',
    'would', 'should', 'please', 'tell', 'explain'
}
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
    tokens = re.findall(r"[a-zA-Z0-9]+(?:'[a-zA-Z]+)?", text_lower)
    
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
# We configure it to use our preprocess_text helper implicitly (or pass pre-cleaned text)
vectorizer = TfidfVectorizer()

# 4. Fit and transform the preprocessed FAQ questions into a TF-IDF matrix
tfidf_matrix = vectorizer.fit_transform(preprocessed_faqs)


@app.route('/')
def home():
    """Renders the main FAQ Chatbot chatbot-style web interface."""
    return render_template('index.html')


@app.route('/health')
def health():
    """Reports whether the FAQ engine is ready."""
    return jsonify({
        "status": "ok",
        "faq_count": len(FAQS),
        "categories": sorted({faq["category"] for faq in FAQS})
    })


@app.route('/chat', methods=['POST'])
def chat():
    """
    API endpoint that accepts user questions, calculates cosine similarity 
    against pre-processed FAQs, and returns the highest matching response.
    
    Expected JSON Input:
        { "message": "What is Python?" }
        
    Expected JSON Output:
        {
            "answer": "Python is a high-level, interpreted...",
            "matched_question": "What is Python?",
            "confidence": 0.852,
            "category": "Python"
        }
    """
    try:
        # Step 1: Extract the message from the request body
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({"answer": "Error: Missing 'message' key in request.", "confidence": 0.0}), 400
            
        if not isinstance(data['message'], str):
            return jsonify({"answer": "Error: 'message' must be text.", "confidence": 0.0}), 400
        user_query = data['message'].strip()
        category = data.get('category', 'all')
        if len(user_query) > 150:
            return jsonify({"answer": "Please keep your question under 150 characters.", "confidence": 0.0}), 400
        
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
        if isinstance(category, str) and category != 'all':
            allowed_indices = [
                index for index, faq in enumerate(FAQS)
                if faq["category"].lower() == category.lower()
            ]
            if allowed_indices:
                for index in range(len(FAQS)):
                    if index not in allowed_indices:
                        similarities[index] = -1.0
        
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
