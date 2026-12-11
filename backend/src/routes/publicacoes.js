const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant, requireRole } = require("../middlewares/tenant");

const router = express.Router();
router.use(verifyToken, requireTenant);

// Listar publicações da base atual
router.get("/", async (req, res) => {
  const { tipo, idioma } = req.query;

  try {
    let sql = `
      SELECT p.*, u.nome AS criador_nome
      FROM publicacoes p
      JOIN usuarios u ON u.id = p.id_criador
      WHERE p.id_empresa = ?
    `;
    const params = [req.tenant.id_empresa];

    if (tipo) {
      sql += " AND p.tipo = ?";
      params.push(tipo);
    }
    if (idioma) {
      sql += " AND p.idioma_principal = ?";
      params.push(idioma);
    }

    sql += " ORDER BY p.created_at DESC";
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar publicações:", error);
    return res.status(500).json({ error: "Erro ao listar publicações." });
  }
});

// Criar nova publicação (jornal, revista, blog, carta, coleção)
router.post("/", async (req, res) => {
  const {
    nome,
    slug,
    tipo,
    descricao,
    idioma_principal = "pt-BR",
    logo_url,
    capa_url,
    cor_primaria,
    cor_secundaria,
    config_visual_json,
    monetizacao_tipo = "gratuito",
  } = req.body;

  if (!nome || !slug || !tipo) {
    return res.status(400).json({ error: "Campos obrigatórios: nome, slug e tipo." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO publicacoes
         (id_empresa, id_criador, nome, slug, tipo, descricao, idioma_principal,
          logo_url, capa_url, cor_primaria, cor_secundaria, config_visual_json, monetizacao_tipo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.tenant.id_empresa,
        req.user.id,
        nome,
        slug,
        tipo,
        descricao || null,
        idioma_principal,
        logo_url || null,
        capa_url || null,
        cor_primaria || null,
        cor_secundaria || null,
        config_visual_json ? JSON.stringify(config_visual_json) : null,
        monetizacao_tipo,
      ]
    );

    const publicacaoId = result.insertId;

    // Criador entra automaticamente como editor_chefe aprovado
    await pool.query(
      `INSERT INTO publicacao_autores
         (id_empresa, id_publicacao, id_usuario, papel, status_aprovacao, aprovado_por, aprovado_em)
       VALUES (?, ?, ?, 'editor_chefe', 'aprovado', ?, NOW())`,
      [req.tenant.id_empresa, publicacaoId, req.user.id, req.user.id]
    );

    return res.status(201).json({
      message: "Publicação criada com sucesso!",
      id: publicacaoId,
    });
  } catch (error) {
    console.error("Erro ao criar publicação:", error);
    return res.status(500).json({ error: "Erro ao criar publicação." });
  }
});

// Solicitar participação como autor/colaborador
router.post("/:id/autores", async (req, res) => {
  const { id } = req.params;
  const { papel = "autor" } = req.body;

  try {
    await pool.query(
      `INSERT INTO publicacao_autores (id_empresa, id_publicacao, id_usuario, papel, status_aprovacao)
       VALUES (?, ?, ?, ?, 'pendente')
       ON DUPLICATE KEY UPDATE papel = VALUES(papel), status_aprovacao = 'pendente'`,
      [req.tenant.id_empresa, id, req.user.id, papel]
    );

    return res.status(201).json({ message: "Solicitação de autoria enviada!" });
  } catch (error) {
    console.error("Erro ao solicitar autoria:", error);
    return res.status(500).json({ error: "Erro ao solicitar autoria." });
  }
});

// Aprovar ou rejeitar autor (admin/super_admin da base)
router.patch("/:id/autores/:id_usuario", requireRole("admin"), async (req, res) => {
  const { id, id_usuario } = req.params;
  const { status_aprovacao } = req.body;

  if (!["aprovado", "rejeitado"].includes(status_aprovacao)) {
    return res.status(400).json({ error: "status_aprovacao deve ser 'aprovado' ou 'rejeitado'." });
  }

  try {
    const [result] = await pool.query(
      `UPDATE publicacao_autores
       SET status_aprovacao = ?, aprovado_por = ?, aprovado_em = NOW()
       WHERE id_empresa = ? AND id_publicacao = ? AND id_usuario = ?`,
      [status_aprovacao, req.user.id, req.tenant.id_empresa, id, id_usuario]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Solicitação não encontrada." });
    }

    return res.json({ message: `Autor ${status_aprovacao} com sucesso!` });
  } catch (error) {
    console.error("Erro ao aprovar autor:", error);
    return res.status(500).json({ error: "Erro ao atualizar status do autor." });
  }
});

module.exports = router;

