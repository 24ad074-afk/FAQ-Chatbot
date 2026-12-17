// nlpEngine.ts
/**
 * Dynamic Client-Side Natural Language Processing Engine
 * 
 * Replicates the complete Python scikit-learn & NLTK stack in pure TypeScript:
 * 1. Tokenizes inputs (lowercase + word boundary parser).
 * 2. Filters out common English stopwords (similar to nltk.corpus.stopwords).
 * 3. Builds a statistical Document Vocabulary corpus from the FAQ list.
 * 4. Measures Term Frequency (TF) and state-weighted Inverse Document Frequency (IDF).
 * 5. Preforms L2 vector normalization.
 * 6. Computes Dot Product space (which equals Cosine Similarity of normalized vectors).
 */

import { FAQS, FAQItem } from './faqData';

// Subset list of standard English nltk stopwords
const STOPWORDS = new Set([
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're", "you've", "you'll", "you'd",
  'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', "she's", 'her', 'hers',
  'herself', 'it', "it's", 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which',
  'who', 'whom', 'this', 'that', "that'll", 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but',
  'if', 'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against',
  'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down',
  'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when',
  'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just',
  'don', "don't", 'should', "should've", 'now', 'd', 'll', 'm', 'o', 're', 've', 'y', 'ain', 'aren',
  "aren't", 'couldn', "couldn't", 'didn', "didn't", 'doesn', "doesn't", 'hadn', "hadn't", 'hasn', "hasn't",
  'haven', "haven't", 'isn', "isn't", 'ma', 'mightn', "mightn't", 'mustn', "mustn't", 'needn', "needn't",
  'shan', "shan't", 'shouldn', "shouldn't", 'wasn', "wasn't", 'weren', "weren't", 'won', "won't", 'wouldn',
  "wouldn't", 'explain', 'tell', 'show', 'tutorial', 'guide', 'know'
]);

/**
 * Clean & Preprocess strings (Tokenize, lower-case filter, remove english stopwords)
 */
export function preprocessText(text: string): string[] {
  const lower = text.toLowerCase();
  
  // Strip non-words and segment terms (tokenization simulation)
  const tokens = lower.match(/[\w']+/g) || [];
  
  // Return tokens filtering out typical stopwords
  return tokens.filter(token => !STOPWORDS.has(token) && token.length > 1);
}

class TfidfEngine {
  private vocab: string[] = [];
  private idf: { [key: string]: number } = {};
  private faqVectors: number[][] = [];
  private faqDocs: string[][] = [];

  constructor() {
    this.train();
  }

  /**
   * Evaluates dataset, builds vocabulary indices, and trains TF-IDF statistics.
   */
  private train() {
    // Preprocess all 25 questions in the database
    this.faqDocs = FAQS.map(faq => preprocessText(faq.question));
    
    // Acquire unique vocabulary set
    const vocabSet = new Set<string>();
    this.faqDocs.forEach(doc => doc.forEach(word => vocabSet.add(word)));
    this.vocab = Array.from(vocabSet);

    const numDocs = this.faqDocs.length;

    // Calculate IDF (Inverse Document Frequency)
    // Formula: log((1 + TotalDocs) / (1 + DocumentFreq)) + 1
    this.vocab.forEach(word => {
      let docFreq = 0;
      this.faqDocs.forEach(doc => {
        if (doc.includes(word)) docFreq++;
      });
      this.idf[word] = Math.log((1 + numDocs) / (1 + docFreq)) + 1;
    });

    // Generate Unit L2 vectors for each FAQ question in database
    this.faqVectors = this.faqDocs.map(doc => this.getNormalizedVector(doc));
  }

  /**
   * Transforms raw tokens into an L2-normalized vector mapped to the vocabulary.
   */
  private getNormalizedVector(tokens: string[]): number[] {
    // 1. Calculate Term Frequencies (TF)
    const tf: { [key: string]: number } = {};
    tokens.forEach(token => {
      tf[token] = (tf[token] || 0) + 1;
    });

    // 2. Multiply TF by trained IDF coefficients
    const vector = this.vocab.map(word => {
      const wordTf = tf[word] || 0;
      const idfVal = this.idf[word] || 0;
      return wordTf * idfVal;
    });

    // 3. Compute Euclidean L2 Norm magnitude
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));

    if (magnitude === 0) {
      return vector; // Return unchanged if vector is zero
    }

    // 4. Return Normalized unit vector
    return vector.map(val => val / magnitude);
  }

  /**
   * Takes a live query string and calculates the highest Cosine Similarity 
   * comparison score against trained vectors.
   */
  public matchQuery(query: string, category: string = 'all'): { matchedFAQ: FAQItem | null; confidence: number } {
    const queryTokens = preprocessText(query);
    
    // If query has no words left after stopword filtering, do a lightweight backup match
    if (queryTokens.length === 0) {
      return this.backupMatch(query, category);
    }

    const queryVector = this.getNormalizedVector(queryTokens);

    let bestIdx = -1;
    let maxSim = -1;

    // Dot product on L2-normalized vectors yields exact Cosine Similarity [0 to 1]
    FAQS.forEach((faq, idx) => {
      if (category !== 'all' && faq.category !== category) return;
      const faqVector = this.faqVectors[idx];
      let dotProduct = 0;
      for (let i = 0; i < faqVector.length; i++) {
        dotProduct += queryVector[i] * faqVector[i];
      }

      if (dotProduct > maxSim) {
        maxSim = dotProduct;
        bestIdx = idx;
      }
    });

    if (bestIdx !== -1 && maxSim > 0.05) {
      return {
        matchedFAQ: FAQS[bestIdx],
        confidence: parseFloat(maxSim.toFixed(3))
      };
    }

    return { matchedFAQ: null, confidence: 0 };
  }

  /**
   * Fallback substring matching for very short or custom inputs that fail TF-IDF filters.
   */
  private backupMatch(query: string, category: string = 'all'): { matchedFAQ: FAQItem | null; confidence: number } {
    const normalizedQuery = query.toLowerCase().trim();
    if (normalizedQuery.length === 0) return { matchedFAQ: null, confidence: 0 };

    let bestIdx = -1;
    let maxIntersection = 0;

    FAQS.forEach((faq, idx) => {
      if (category !== 'all' && faq.category !== category) return;
      const qText = faq.question.toLowerCase();
      // Calculate basic string overlapping
      if (qText.includes(normalizedQuery) || normalizedQuery.includes(qText)) {
        bestIdx = idx;
        maxIntersection = 0.5; // Fixed reasonable confidence for partial match
      }
    });

    if (bestIdx !== -1) {
      return { matchedFAQ: FAQS[bestIdx], confidence: maxIntersection };
    }

    return { matchedFAQ: null, confidence: 0 };
  }
}

export const tfidfEngine = new TfidfEngine();
export default tfidfEngine;
