import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getArticleById, getCategories, createArticle, updateArticle } from "../services/api";

export default function ArticleForm({ isEdit }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    journalist_id: "",
    categoryIds: [],
  });
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCategories();
    if (isEdit && id) {
      fetchArticle(id);
    }
  }, [id, isEdit]);

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Failed to load categories.", err);
    }
  };

  const fetchArticle = async (id) => {
    setIsLoading(true);
    setError("");
    try {
      const article = await getArticleById(id);
      setFormData({
        title: article.title || "",
        content: article.content || "",
        journalist_id: article.journalist_id ? String(article.journalist_id) : "",
        categoryIds: article.categoryIds || [],
      });
    } catch (err) {
      setError("Failed to load article. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleCategoryId = (categoryId) => {
    const nextCategoryIds = formData.categoryIds.includes(categoryId)
      ? formData.categoryIds.filter((id) => id !== categoryId)
      : [...formData.categoryIds, categoryId];
    setFormData({ ...formData, categoryIds: nextCategoryIds });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const payload = {
      title: formData.title,
      content: formData.content,
      journalist_id: formData.journalist_id ? Number(formData.journalist_id) : null,
      categoryIds: formData.categoryIds,
    };

    try {
      if (isEdit) {
        await updateArticle(id, payload);
      } else {
        await createArticle(payload);
      }
      navigate("/articles");
    } catch (err) {
      setError("Failed to submit article.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form className="article-form" onSubmit={handleSubmit}>
        <h2>{isEdit ? "Edit Article" : "Create Article"}</h2>
        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Title"
          required
        />
        <br />
        <textarea
          name="content"
          value={formData.content}
          onChange={handleChange}
          placeholder="Content"
          required
        />
        <br />
        <input
          name="journalist_id"
          value={formData.journalist_id}
          onChange={handleChange}
          placeholder="Journalist ID"
          required
        />
        <br />
        <div className="category-selection">
          <strong>Categories</strong>
          <div className="category-checkboxes">
            {categories.map((category) => (
              <label key={category.id}>
                <input
                  type="checkbox"
                  value={category.id}
                  checked={formData.categoryIds.includes(category.id)}
                  onChange={() => toggleCategoryId(category.id)}
                />
                {category.name}
              </label>
            ))}
          </div>
        </div>
        <br />
        <button className="main" type="submit">
          {isEdit ? "Edit " : "Create"}
        </button>
      </form>
    </>
  );
}
