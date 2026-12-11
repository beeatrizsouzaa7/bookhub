const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant } = require("../middlewares/tenant");

const router = express.Router();
router.use(verifyToken, requireTenant);

// Listar edições da base (ou filtrar por publicação)
router.get("/", async (req, res) => {
  const { id_publicacao, status } = req.query;

  try {
    let sql = "SELECT * FROM edicoes WHERE id_empresa = ?";
    const params = [req.tenant.id_empresa];

    if (id_publicacao) {
      sql += " AND id_publicacao = ?";
      params.push(id_publicacao);
    }
    if (status) {
      sql += " AND status = ?";
      params.push(status);
    }

    sql += " ORDER BY numero_edicao DESC";
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar edições:", error);
    return res.status(500).json({ error: "Erro ao listar edições." });
  }
});

// Criar nova edição
router.post("/", async (req, res) => {
  const {
    id_publicacao,
    numero_edicao,
    titulo,
    subtitulo,
    resumo,
    capa_url,
    gratuita = 1,
    preco = 0,
  } = req.body;

  if (!id_publicacao || !numero_edicao || !titulo) {
    return res.status(400).json({
      error: "Campos obrigatórios: id_publicacao, numero_edicao e titulo.",
    });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO edicoes
         (id_empresa, id_publicacao, numero_edicao, titulo, subtitulo, resumo, capa_url, gratuita, preco)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.tenant.id_empresa,
        id_publicacao,
        numero_edicao,
        titulo,
        subtitulo || null,
        resumo || null,
        capa_url || null,
        gratuita,
        preco,
      ]
    );

    return res.status(201).json({
      message: "Edição criada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar edição:", error);
    return res.status(500).json({ error: "Erro ao criar edição." });
  }
});

// Alterar status da edição (rascunho, em_revisao, publicada, arquivada)
router.patch("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE edicoes
       SET status = ?,
           publicada_em = IF(? = 'publicada' AND publicada_em IS NULL, NOW(), publicada_em)
       WHERE id = ? AND id_empresa = ?`,
      [status, status, id, req.tenant.id_empresa]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Edição não encontrada." });
    }

    return res.json({ message: "Status da edição atualizado!" });
  } catch (error) {
    console.error("Erro ao atualizar edição:", error);
    return res.status(500).json({ error: "Erro ao atualizar edição." });
  }
});

module.exports = router;

