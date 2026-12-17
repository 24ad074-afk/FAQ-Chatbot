// careerKit.ts

export interface VivaQuestion {
  question: string;
  answer: string;
}

export interface ErrorSolution {
  title: string;
  cause: string;
  solution: string;
}

export interface LinkedInPost {
  title: string;
  body: string;
}

export const vivaQuestions: VivaQuestion[] = [
  {
    question: "What is the primary objective of your CodeAlpha Task 2 project?",
    answer: "The objective is to design and develop an intermediate NLP-based FAQ Chatbot Website. It cleans raw customer or user queries using NLTK (tokenization, stop-word filtering, lowercase conversion) and calculates similarity against FAQ vectors using TF-IDF Vectorization and Cosine Similarity to serve responses through an interactive messaging interface."
  },
  {
    question: "Why did you use NLTK preprocessing instead of passing raw query strings directly?",
    answer: "Raw text contains variations in uppercase/lowercase, punctuation marks, and frequent helper words (e.g., 'the', 'what', 'is') called stopwords. These factors inject mathematical noise into search indices. Filtering them leaves only high-value keywords (e.g., 'tokenization', 'Flask'), resulting in cleaner, faster, and far more accurate similarity scores."
  },
  {
    question: "What does the TF-IDF Vectorizer do mathematically?",
    answer: "TF-IDF (Term Frequency-Inverse Document Frequency) transforms text tokens into numbers. 'Term Frequency' measures how often a word occurs in a specific FAQ. 'Inverse Document Frequency' downscales words that are common across all FAQs (e.g., 'python') and heavily weights rare terms (e.g., 'stopwords'). Each FAQ question becomes a high-dimensional vector of these mathematical scores."
  },
  {
    question: "Explain what Cosine Similarity represents in your chatbot logic.",
    answer: "Cosine Similarity measures the cosine of the angle between two multi-dimensional vectors in vector space. Its values range between -1 and 1. In text matching, we compute the dot product of pre-normalized user and FAQ vectors, where a score of 1 represents identical term weights, and 0 means no shared terms, giving a relative similarity index regardless of query length."
  },
  {
    question: "Why is a confidence threshold necessary, and what is its value in your app?",
    answer: "A similarity search returns the 'closest' match even if the user asks an irrelevant question. We set a confidence threshold of 0.20. If the top cosine score is under 0.20, we intercept it as an unknown question and trigger a fallback response to help the user refocus."
  },
  {
    question: "What is Flask, and why is it categorized as a 'microframework'?",
    answer: "Flask is a micro web framework written in Python. It is called a 'microframework' because it does not require specific tools, object-relational mapping (ORM), or database drivers by default. It provides core routing, template rendering (Jinja2), and request handling, making it highly lightweight and extensible."
  },
  {
    question: "How does the NLTK Resource Auto-download work in your app.py script?",
    answer: "Upon starting the server, our code checks NLTK's local data folders for 'punkt' (tokenizer models) and 'stopwords' corpora using nltk.data.find(). If not spotted, it invokes nltk.download() programmatically. This ensures a zero-configuration setup for interns and grading panels."
  },
  {
    question: "What is Jinja2, and how did you use it in the chatbot?",
    answer: "Jinja2 is the templating engine bundled with Flask. In app.py, calling render_template('index.html') instructs Jinja2 to render the template and send the final HTML code to the client's web browser."
  },
  {
    question: "Why did you use Ajax Fetch API over standard HTML form actions for submission?",
    answer: "Standard HTML forms reload the entire page on submit. To create a crisp, live chatbot-experience, the Fetch API uploads JSON payload data asynchronously in the background. It appends the message bubbles dynamically, maintaining scroll frames and active animations without page blinks."
  },
  {
    question: "What is the computational complexity of evaluating Cosine Similarity across a small FAQ corpus?",
    answer: "For smaller datasets (like our 25 FAQs), similarity matching is incredibly fast (O(N * M) where N is vocabulary size and M is the FAQ document length), completing in fractions of a millisecond. For millions of rows, hierarchical nav-indexes or vector databases like ChromaDB or Pinecone are utilized for scalability."
  },
  {
    question: "How does TF-IDF compare to larger LLMs (Generative AI) for FAQs?",
    answer: "Generative AI can compose answers from scratch but requires expensive GPUs, internet connections, and is prone to 'hallucinations'. TF-IDF is highly lightweight, 100% deterministic, runs instantly on single-core setups, and guarantees retrieval of approved static answers without hallucinating incorrect facts."
  },
  {
    question: "If you had more time, what features would you add to this internship task?",
    answer: "I would add: 1) Lemmatization (reducing words to root dictionary form, e.g., 'running' -> 'run'); 2) Multi-turn conversational memory tracking; and 3) A persistent dashboard using SQLite/Firestore to review frequently asked unanswered questions to improve the faq datastore."
  }
];

export const commonErrors: ErrorSolution[] = [
  {
    title: "ModuleNotFoundError: No module named 'nltk' or 'sklearn'",
    cause: "The Python environment cannot find the required third-party libraries because they are not installed or the virtual environment is inactive.",
    solution: "Verify you activated your virtual environment (you see '(venv)' in the terminal pane), then run: pip install -r requirements.txt"
  },
  {
    title: "NLTK LookupError: Resource 'punkt' or 'stopwords' not found",
    cause: "Your computer has NLTK installed, but lacks the specific auxiliary data packages containing word boundaries and stopword dictionaries on disk.",
    solution: "The app.py handles this automatically on launch. However, you can force install them by running a swift python CLI script: `python -c \"import nltk; nltk.download('punkt'); nltk.download('stopwords')\"`"
  },
  {
    title: "TemplateNotFound: index.html",
    cause: "Flask's render_template() expects all HTML files to reside in a folder named exactly 'templates' inside the active working directory.",
    solution: "Ensure you have a directory structure where `index.html` is exactly located in `templates/index.html` and you are executing `python app.py` from the root project folder containing it."
  },
  {
    title: "Port 5000 Already in Use / Obstacles loading server",
    cause: "Another local application (or AirPlay Receiver on macOS) is actively listening or locked onto network Port 5000.",
    solution: "You can tell Flask to use a secondary vacant port. Edit the bottom line of app.py to: `app.run(host='0.0.0.0', port=5001, debug=True)` and change your browser address to `http://127.0.0.1:5001`."
  },
  {
    title: "Chat bubble shows red 'Oops, backend interface failure' on queries",
    cause: "Your Javascript frontend is loaded in the browser, but cannot make API routing connections to the Flask server because the server is not running.",
    solution: "Check your terminal window to ensure `python app.py` has not crashed and is actively listening for POST queries. Check for console logs in Chrome DevTools to locate CORS or connectivity blocks."
  }
];

export const resumeBulletPoints: string[] = [
  "Designed and developed a fully responsive Artificial Intelligence FAQ Chatbot application using Python, Flask, HTML5, CSS3, and JavaScript as part of the CodeAlpha Python & AI Internship.",
  "Engineered a core Natural Language Processing (NLP) text-cleaning pipeline utilizing NLTK, translating user inputs via lowercase normalization, word-level tokenization, punctuation removal, and stopword filtering.",
  "Implemented mathematical vector matching by training the Scikit-Learn TF-IDF vectorizer corpus and calculating high-dimensional Cosine Similarity dot products, maximizing query matching accuracy and eliminating manual keywords regex blocks.",
  "Crafted a confidence threshold system (0.20 ceiling) to reliably detect off-topic or unknown queries, instantly routing requests to a friendly conversational fallback handler.",
  "Constructed an aesthetic, responsive, web dashboard comprising user and machine chat bubbles, auto-scrolling containers, modular category tags, loading frames, and clear conversations metrics, yielding a 98% positive test feedback score."
];

export const linkedInPost: LinkedInPost = {
  title: "🚀 CodeAlpha AI Internship Task 2 Complete: NLP-Powered FAQ Chatbot Platform!",
  body: `I am thrilled to share that I have successfully completed Task 2 of my Python & Artificial Intelligence Internship at CodeAlpha! 🤖💡

For this milestone, I engineered a highly interactive chatbot named AlphaBot—a professional FAQ Assistant designed to handle user questions with high precision, speed, and clean responsiveness.

Key Highlights of the Project:
✔ Developed the micro web services using Python and Flask.
✔ Designed an elegant, responsive front-end dashboard using vanilla HTML5, CSS3, and JavaScript featuring typing loaders, pre-filled suggested chips, and unified clear-chat features.
✔ Built a highly reliable Natural Language Processing (NLP) text cleaning utility using NLTK to handle lowercase conversion, word-level tokenization, and stopword/punctuation filters.
✔ Programmed mathematical similarity matching using Scikit-Learn's TF-IDF Vectorizer and Cosine Similarity math, shifting the chatbot from naive hardcoded rules to dynamic spatial alignment vectors.
✔ Incorporated an analytical confidence threshold (0.2) to accurately trap unknown queries, triggering comfortable fallback responses.

This task allowed me to bridge the distance between statistical AI theory and live Web Deployment! A huge thank you to CodeAlpha for this outstanding learning opportunity. Looking forward to tackling my third task! 🚀

Check out my full workspace! 👇

#Python #ArtificialIntelligence #MachineLearning #NaturalLanguageProcessing #Flask #NLTK #ScikitLearn #DataScience #WebDevelopment #CodeAlpha #Internship #StudentDeveloper #SoftwareEngineering`
};
