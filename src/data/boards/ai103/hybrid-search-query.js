export default {
  id: "hybrid-search-query",
  num: 18,
  domain: "extraction",
  layout: "code",
  title: "Hybrid + semantic query",
  tagline: "One search call: keywords, vectors and the semantic ranker.",
  brief:
    "Northwind's policy assistant queries an AI Search index whose vector field has a vectorizer attached. Send the user's question as text, merge keyword and vector results, then re-rank and print the re-rank score.",
  requirements: [
    "Send the question as text, not a precomputed vector",
    "Combine keyword and vector search in one request",
    "Re-rank with the semantic ranker",
    "Print the semantic re-rank score of each hit",
  ],
  lang: "python",
  code: `# search = SearchClient(...) is already set up

results = search.search(
    search_text=question,
    vector_queries=[{{vq}}(
        text=question,
        {{knn}}=50,
        fields="text_vector")],
    query_type="{{qt}}",
    {{sem}}="semantic-config",
    top=5)

for r in results:
    print(r["{{score}}"])`,
  nodes: [
    { id: "vq", role: "Vector query class", hint: "Takes plain text and lets the index's vectorizer turn it into a vector at query time." },
    { id: "knn", role: "Neighbors argument", hint: "How many nearest vector matches to fetch. The semantic ranker re-ranks the top 50." },
    { id: "qt", role: "Query type", hint: "The value that switches on the semantic ranker." },
    { id: "sem", role: "Config argument", hint: "Names the semantic configuration to use, which lists the fields the ranker reads." },
    { id: "score", role: "Result key", hint: "The key holding the 0 to 4 score that the semantic ranker assigned." },
  ],
  cards: {
    "vectorizable-text-query": { short: "VectorizableTextQuery", what: "Sends text. The index's vectorizer embeds it at query time.", code: true },
    "k-nn": { short: "k_nearest_neighbors", what: "How many nearest vector matches to return for the query.", code: true },
    "semantic-type": { short: "semantic", what: "The query_type value that adds L2 re-ranking by the semantic ranker.", code: true },
    "sem-config-arg": { short: "semantic_configuration_name", what: "Picks the semantic configuration defined on the index.", code: true },
    "reranker-key": { short: "@search.reranker_score", what: "The semantic ranker's score, 0 to 4. Only present with query_type semantic.", code: true },
    "vectorized-query": { short: "VectorizedQuery", what: "Sends a vector you already computed, as vector=[...].", code: true },
    "search-score": { short: "@search.score", what: "The BM25 or fused (RRF) relevance score for a hit.", code: true },
    "simple-type": { short: "simple", what: "The default query type: plain keyword parsing, no semantic re-ranking.", code: true },
  },
  slots: {
    vq: "vectorizable-text-query",
    knn: "k-nn",
    qt: "semantic-type",
    sem: "sem-config-arg",
    score: "reranker-key",
  },
  notes: {
    vq: "VectorizableTextQuery sends text and the index's vectorizer embeds it. It works only if a vectorizer is attached to the field's profile.",
    knn: "k_nearest_neighbors sets how many vector hits come back. 50 matches what the semantic ranker re-ranks.",
    qt: "query_type=\"semantic\" adds the L2 re-ranker on top of the hybrid (keyword + vector, merged by RRF) results.",
    sem: "semantic_configuration_name selects which fields the semantic ranker reads.",
    score: "@search.reranker_score is the semantic score, 0 to 4. It only exists when query_type is semantic.",
  },
  decoys: [
    { card: "vectorized-query", why: "VectorizedQuery needs a vector you computed yourself. Here you hand over text and let the vectorizer embed it." },
    { card: "search-score", why: "@search.score is the keyword or fused score. The semantic re-rank score is @search.reranker_score." },
    { card: "simple-type", why: "\"simple\" is the default keyword query type. It never calls the semantic ranker, so no re-rank score appears." },
  ],
  trap: "Text in, vectorizer embeds: VectorizableTextQuery. A vector you computed yourself: VectorizedQuery.",
  takeaways: [
    "search_text plus vector_queries makes the request hybrid, merged with RRF.",
    "query_type=\"semantic\" plus a configuration name adds the re-ranker.",
    "@search.reranker_score (0 to 4) exists only on semantic queries.",
  ],
  curveballs: [
    {
      twist: "The vector field has no vectorizer, and the app already computes query embeddings itself.",
      affects: ["vq"],
      answer: "Switch to VectorizedQuery and pass vector=your_embedding. It must come from the same model and dimensions the chunks were indexed with. The rest of the call stays.",
    },
    {
      twist: "To cut cost, the team drops the semantic ranker and keeps plain hybrid search.",
      affects: ["qt", "sem", "score"],
      answer: "Hybrid needs no semantic ranker: keep search_text and the vector query. Set query_type back to simple, drop the semantic configuration argument and read @search.score, the fused score. A re-rank score no longer exists.",
    },
  ],
  review: [
    {
      node: "knn",
      text: "The app sets k_nearest_neighbors=50, so the semantic ranker re-ranks a full candidate set.",
    },
    {
      node: "score",
      text: "The app sorts hits by @search.score to get the semantic ordering.",
      flaw: { why: "@search.score is the keyword or fused score. The semantic score is @search.reranker_score.", fix: "Read and sort by @search.reranker_score." },
    },
    {
      node: "vq",
      text: "The app computes an embedding and passes it to VectorizableTextQuery as text.",
      flaw: { why: "VectorizableTextQuery expects text for the vectorizer to embed, not a vector.", fix: "Send the question text, or use VectorizedQuery for your own vector." },
    },
    { node: "sem", text: "The semantic configuration named in the call must already exist on the index." },
    {
      node: "qt",
      text: "The call keeps query_type at its default, and the app prints @search.reranker_score.",
      flaw: { why: "Without query_type semantic there is no re-ranking, so the score key is missing.", fix: "Set query_type to semantic and name the semantic configuration." },
    },
  ],
};
