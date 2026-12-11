const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant, requireRole } = require("../middlewares/tenant");

const router = express.Router();
router.use(verifyToken, requireTenant);

// Listar seleções editoriais ativas da base atual
router.get("/", async (req, res) => {
  const { tipo, idioma } = req.query;

  try {
    let sql = "SELECT * FROM selecoes_editoriais WHERE id_empresa = ? AND ativo = 1";
    const params = [req.tenant.id_empresa];

    if (tipo) {
      sql += " AND tipo = ?";
      params.push(tipo);
    }
    if (idioma) {
      sql += " AND idioma = ?";
      params.push(idioma);
    }

    sql += " ORDER BY created_at DESC";
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar seleções editoriais:", error);
    return res.status(500).json({ error: "Erro ao listar seleções editoriais." });
  }
});

// Criar seleção editorial (admin ou super_admin)
router.post("/", requireRole("admin"), async (req, res) => {
  const { titulo, descricao, tipo = "curadoria", idioma = "pt-BR" } = req.body;

  if (!titulo) {
    return res.status(400).json({ error: "Informe o título da seleção." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO selecoes_editoriais
         (id_empresa, titulo, descricao, tipo, idioma, criado_por)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.tenant.id_empresa, titulo, descricao || null, tipo, idioma, req.user.id]
    );

    return res.status(201).json({
      message: "Seleção editorial criada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar seleção editorial:", error);
    return res.status(500).json({ error: "Erro ao criar seleção editorial." });
  }
});

// Adicionar item à seleção editorial
router.post("/:id/itens", requireRole("admin"), async (req, res) => {
  const { id } = req.params;
  const { id_publicacao, id_edicao, id_texto, ordem = 0 } = req.body;

  if (!id_publicacao && !id_edicao && !id_texto) {
    return res.status(400).json({
      error: "Informe id_publicacao, id_edicao ou id_texto.",
    });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO selecao_editorial_itens
         (id_empresa, id_selecao, id_publicacao, id_edicao, id_texto, ordem)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.tenant.id_empresa,
        id,
        id_publicacao || null,
        id_edicao || null,
        id_texto || null,
        ordem,
      ]
    );

    return res.status(201).json({
      message: "Item adicionado à seleção!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao adicionar item à seleção:", error);
    return res.status(500).json({ error: "Erro ao adicionar item à seleção." });
  }
});

module.exports = router;

