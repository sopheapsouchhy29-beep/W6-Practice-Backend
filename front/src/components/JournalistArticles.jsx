import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getArticlesByJournalistId } from "../services/api";

export default function JournalistArticles() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchJournalistArticles();
  }, [id]);

  const fetchJournalistArticles = async () => {
    setIsLoading(true);
    setError("");

    try {
      const data = await getArticlesByJournalistId(id);
      setArticles(data);
    } catch (err) {
      setError("Failed to load journalist articles.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <button onClick={() => navigate(-1)}>Back</button>
      <h2>Articles by Journalist {id}</h2>

      {isLoading && <div>Loading...</div>}
      {error && <div style={{ color: "red" }}>{error}</div>}
      {!isLoading && articles.length === 0 && <div>No articles found.</div>}

      <div className="article-list">
        {articles.map((article) => (
          <div key={article.id} className="article-card">
            <div className="article-title">{article.title}</div>
            <div className="article-excerpt">{article.content}</div>
            <button onClick={() => navigate(`/articles/${article.id}`)}>View</button>
          </div>
        ))}
      </div>
    </div>
  );
}
