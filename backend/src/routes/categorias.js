const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant, requireRole } = require("../middlewares/tenant");

const router = express.Router();
router.use(verifyToken, requireTenant);

// Listar categorias da base atual
router.get("/", async (req, res) => {
  const { idioma } = req.query;

  try {
    let sql = "SELECT * FROM categorias WHERE id_empresa = ?";
    const params = [req.tenant.id_empresa];

    if (idioma) {
      sql += " AND idioma = ?";
      params.push(idioma);
    }

    sql += " ORDER BY nome ASC";
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar categorias:", error);
    return res.status(500).json({ error: "Erro ao listar categorias." });
  }
});

// Criar categoria (admin ou super_admin)
router.post("/", requireRole("admin"), async (req, res) => {
  const { nome, slug, descricao, idioma = "pt-BR" } = req.body;

  if (!nome || !slug) {
    return res.status(400).json({ error: "Campos obrigatórios: nome e slug." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO categorias (id_empresa, nome, slug, descricao, idioma)
       VALUES (?, ?, ?, ?, ?)`,
      [req.tenant.id_empresa, nome, slug, descricao || null, idioma]
    );

    return res.status(201).json({
      message: "Categoria criada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar categoria:", error);
    return res.status(500).json({ error: "Erro ao criar categoria." });
  }
});

// Remover categoria (admin ou super_admin)
router.delete("/:id", requireRole("admin"), async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      "DELETE FROM categorias WHERE id = ? AND id_empresa = ?",
      [id, req.tenant.id_empresa]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Categoria não encontrada." });
    }

    return res.json({ message: "Categoria removida com sucesso!" });
  } catch (error) {
    console.error("Erro ao remover categoria:", error);
    return res.status(500).json({ error: "Erro ao remover categoria." });
  }
});

module.exports = router;

