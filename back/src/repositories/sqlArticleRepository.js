import { pool } from "../utils/database.js";

function normalizeArticleRows(rows) {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    journalist_id: row.journalist_id,
    journalist_name: row.journalist_name,
    journalist_email: row.journalist_email,
    journalist_bio: row.journalist_bio,
    categories: row.categories ? row.categories.split(",") : [],
  }));
}

// Get all articles with journalist and category details
export async function getArticles(categoryIds) {
  const baseQuery = `
    SELECT articles.id,
           articles.title,
           articles.content,
           articles.journalist_id,
           journalists.name AS journalist_name,
           journalists.email AS journalist_email,
           journalists.bio AS journalist_bio,
           GROUP_CONCAT(DISTINCT categories.name) AS categories
    FROM articles
    LEFT JOIN journalists ON articles.journalist_id = journalists.id
    LEFT JOIN article_categories ON articles.id = article_categories.article_id
    LEFT JOIN categories ON article_categories.category_id = categories.id
  `;

  let query = baseQuery + ` GROUP BY articles.id`;
  let params = [];

  if (categoryIds && categoryIds.length > 0) {
    query = `
      SELECT articles.id,
             articles.title,
             articles.content,
             articles.journalist_id,
             journalists.name AS journalist_name,
             journalists.email AS journalist_email,
             journalists.bio AS journalist_bio,
             GROUP_CONCAT(DISTINCT categories.name) AS categories
      FROM articles
      LEFT JOIN journalists ON articles.journalist_id = journalists.id
      LEFT JOIN article_categories ON articles.id = article_categories.article_id
      LEFT JOIN categories ON article_categories.category_id = categories.id
      WHERE categories.id IN (?)
      GROUP BY articles.id
    `;
    params = [categoryIds];
  }

  const [rows] = await pool.query(query, params);
  return normalizeArticleRows(rows);
}

// Get one article by ID with journalist and category details
export async function getArticleById(id) {
  const [rows] = await pool.query(`
    SELECT articles.id,
           articles.title,
           articles.content,
           articles.journalist_id,
           journalists.name AS journalist_name,
           journalists.email AS journalist_email,
           journalists.bio AS journalist_bio,
           GROUP_CONCAT(DISTINCT categories.name) AS categories
    FROM articles
    LEFT JOIN journalists ON articles.journalist_id = journalists.id
    LEFT JOIN article_categories ON articles.id = article_categories.article_id
    LEFT JOIN categories ON article_categories.category_id = categories.id
    WHERE articles.id = ?
    GROUP BY articles.id
  `, [id]);
  if (!rows[0]) return null;
  return normalizeArticleRows(rows)[0];
}

// Create a new article
export async function createArticle(article) {
  const { title, content, journalist_id = null, categoryIds = [] } = article;
  const [result] = await pool.query(
    "INSERT INTO articles (title, content, journalist_id) VALUES (?, ?, ?)",
    [title, content, journalist_id]
  );

  if (categoryIds && categoryIds.length > 0) {
    const values = categoryIds.map((categoryId) => [result.insertId, categoryId]);
    await pool.query(
      "INSERT INTO article_categories (article_id, category_id) VALUES ?",
      [values]
    );
  }

  return { id: result.insertId, title, content, journalist_id, categoryIds };
}

// Update an article by ID
export async function updateArticle(id, updatedData) {
  const { title, content, journalist_id = null, categoryIds = [] } = updatedData;
  await pool.query(
    "UPDATE articles SET title = ?, content = ?, journalist_id = ? WHERE id = ?",
    [title, content, journalist_id, id]
  );

  if (categoryIds) {
    await pool.query("DELETE FROM article_categories WHERE article_id = ?", [id]);
    if (categoryIds.length > 0) {
      const values = categoryIds.map((categoryId) => [id, categoryId]);
      await pool.query("INSERT INTO article_categories (article_id, category_id) VALUES ?", [values]);
    }
  }

  return { id, title, content, journalist_id, categoryIds };
}

// Delete an article by ID
export async function deleteArticle(id) {
  await pool.query("DELETE FROM article_categories WHERE article_id = ?", [id]);
  const [result] = await pool.query("DELETE FROM articles WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

export async function getArticlesByJournalistId(journalistId) {
  const rows = await getArticles();
  return rows.filter((article) => String(article.journalist_id) === String(journalistId));
}

export async function getCategories() {
  const [rows] = await pool.query("SELECT id, name FROM categories");
  return rows;
}

export async function getArticlesByCategoryId(categoryId) {
  const [rows] = await pool.query(`
    SELECT articles.id,
           articles.title,
           articles.content,
           articles.journalist_id,
           journalists.name AS journalist_name,
           journalists.email AS journalist_email,
           journalists.bio AS journalist_bio,
           GROUP_CONCAT(DISTINCT categories.name) AS categories
    FROM articles
    LEFT JOIN journalists ON articles.journalist_id = journalists.id
    LEFT JOIN article_categories ON articles.id = article_categories.article_id
    LEFT JOIN categories ON article_categories.category_id = categories.id
    WHERE categories.id = ?
    GROUP BY articles.id
  `, [categoryId]);
  return normalizeArticleRows(rows);
}
