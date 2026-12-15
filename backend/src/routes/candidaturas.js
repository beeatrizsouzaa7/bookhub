const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant, requireRole } = require("../middlewares/tenant");

const router = express.Router();

const VALID_STATUSES = [
  "aguardando_avaliacao",
  "em_analise",
  "entrevista_contato",
  "aprovada",
  "recusada",
];

// Listar editoras ativas disponíveis para candidatura (qualquer usuário autenticado)
router.get("/editoras-abertas", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nome, razao_social FROM empresas WHERE ativo = 1 ORDER BY nome ASC"
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar editoras para candidatura:", error);
    return res.status(500).json({ error: "Erro ao listar editoras." });
  }
});

// Listar candidaturas da própria usuária
router.get("/minhas", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, e.nome AS nome_editora, ea.nome AS nome_editora_avaliadora
       FROM candidaturas_escritoras c
       LEFT JOIN empresas e ON e.id = c.id_empresa
       LEFT JOIN empresas ea ON ea.id = c.id_editora_avaliadora
       WHERE c.id_usuario = ?
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar minhas candidaturas:", error);
    return res.status(500).json({ error: "Erro ao carregar suas candidaturas." });
  }
});

// Enviar nova candidatura de escritora (leitora -> candidata)
router.post("/", verifyToken, async (req, res) => {
  const {
    id_empresa = null,
    pseudonimo,
    apresentacao,
    experiencia = "",
    disponibilidade = "",
    generos = "",
    tipo_escrita = "",
    portfolio_url = "",
    texto_amostra = "",
  } = req.body || {};

  if (!pseudonimo || !String(pseudonimo).trim() || !apresentacao || !String(apresentacao).trim()) {
    return res.status(400).json({
      error: "Informe seu pseudônimo e uma apresentação pessoal.",
    });
  }

  try {
    const empresaId = id_empresa ? Number(id_empresa) : null;
    if (empresaId) {
      const [emps] = await pool.query("SELECT id FROM empresas WHERE id = ? AND ativo = 1", [empresaId]);
      if (emps.length === 0) {
        return res.status(404).json({ error: "Editora selecionada não encontrada ou inativa." });
      }
    }

    const [result] = await pool.query(
      `INSERT INTO candidaturas_escritoras
         (id_usuario, id_empresa, pseudonimo, apresentacao, experiencia, disponibilidade,
          generos, tipo_escrita, portfolio_url, texto_amostra, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'aguardando_avaliacao')`,
      [
        req.user.id,
        empresaId,
        String(pseudonimo).trim().slice(0, 120),
        String(apresentacao).trim(),
        String(experiencia || "").trim() || null,
        String(disponibilidade || "").trim().slice(0, 180) || null,
        String(generos || "").trim().slice(0, 180) || null,
        String(tipo_escrita || "").trim().slice(0, 120) || null,
        String(portfolio_url || "").trim().slice(0, 255) || null,
        String(texto_amostra || "").trim() || null,
      ]
    );

    return res.status(201).json({
      message: "Candidatura enviada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao enviar candidatura:", error);
    return res.status(500).json({ error: "Erro ao enviar candidatura." });
  }
});

// Painel da Editora: listar candidaturas recebidas pela base (admin ou super_admin)
router.get("/", verifyToken, requireTenant, requireRole("admin"), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.nome AS candidato_nome, u.email AS candidato_email,
              e.nome AS nome_editora
       FROM candidaturas_escritoras c
       JOIN usuarios u ON u.id = c.id_usuario
       LEFT JOIN empresas e ON e.id = c.id_empresa
       WHERE c.id_empresa = ? OR c.id_empresa IS NULL
       ORDER BY c.updated_at DESC, c.created_at DESC`,
      [req.tenant.id_empresa]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar candidaturas da editora:", error);
    return res.status(500).json({ error: "Erro ao listar candidaturas." });
  }
});

// Atualizar status da candidatura (aprovação vincula a escritora à base)
router.patch("/:id/status", verifyToken, requireTenant, requireRole("admin"), async (req, res) => {
  const candId = Number(req.params.id);
  const { status, observacao_editora = "" } = req.body || {};

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Status inválido para candidatura." });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      "SELECT * FROM candidaturas_escritoras WHERE id = ? FOR UPDATE",
      [candId]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Candidatura não encontrada." });
    }

    const cand = rows[0];
    if (cand.id_empresa && Number(cand.id_empresa) !== Number(req.tenant.id_empresa) && !req.user.is_super_admin) {
      await conn.rollback();
      return res.status(403).json({ error: "Esta candidatura pertence a outra editora." });
    }

    await conn.query(
      `UPDATE candidaturas_escritoras
       SET status = ?, id_editora_avaliadora = ?, avaliado_por = ?, observacao_editora = ?
       WHERE id = ?`,
      [
        status,
        req.tenant.id_empresa,
        req.user.id,
        String(observacao_editora || "").trim() || cand.observacao_editora,
        candId,
      ]
    );

    if (status === "aprovada") {
      // Atualiza perfil para permitir escrita mantendo acesso de leitura ('ambos')
      await conn.query(
        `UPDATE usuarios
         SET tipo_perfil = CASE WHEN tipo_perfil = 'leitora' THEN 'ambos' ELSE tipo_perfil END,
             ativo = 1
         WHERE id = ?`,
        [cand.id_usuario]
      );

      // Vincula a escritora exclusivamente à base que a aprovou
      const [existingLink] = await conn.query(
        "SELECT id FROM usuario_empresa WHERE id_usuario = ? AND id_empresa = ?",
        [cand.id_usuario, req.tenant.id_empresa]
      );
      if (existingLink.length > 0) {
        await conn.query(
          "UPDATE usuario_empresa SET ativo = 1 WHERE id_usuario = ? AND id_empresa = ?",
          [cand.id_usuario, req.tenant.id_empresa]
        );
      } else {
        await conn.query(
          `INSERT INTO usuario_empresa (id_usuario, id_empresa, cargo, ativo)
           VALUES (?, ?, 'usuario', 1)`,
          [cand.id_usuario, req.tenant.id_empresa]
        );
      }
    }

    await conn.commit();
    return res.json({
      message:
        status === "aprovada"
          ? "Candidatura aprovada e escritora vinculada à sua base!"
          : "Status da candidatura atualizado.",
      status,
    });
  } catch (error) {
    await conn.rollback();
    console.error("Erro ao atualizar status da candidatura:", error);
    return res.status(500).json({ error: "Erro ao atualizar candidatura." });
  } finally {
    conn.release();
  }
});

// Mensagens de entrevista/contato entre editora e candidata
router.get("/:id/mensagens", verifyToken, async (req, res) => {
  const candId = Number(req.params.id);
  try {
    const [cands] = await pool.query("SELECT * FROM candidaturas_escritoras WHERE id = ?", [candId]);
    if (cands.length === 0) return res.status(404).json({ error: "Candidatura não encontrada." });
    const cand = cands[0];

    const isOwner = Number(cand.id_usuario) === Number(req.user.id);
    let isEditoraAdmin = Boolean(req.user.is_super_admin);
    if (!isOwner && !isEditoraAdmin) {
      const empresaHeader = Number(req.header("x-empresa-id"));
      if (empresaHeader && (!cand.id_empresa || Number(cand.id_empresa) === empresaHeader)) {
        const [links] = await pool.query(
          "SELECT cargo, ativo FROM usuario_empresa WHERE id_usuario = ? AND id_empresa = ?",
          [req.user.id, empresaHeader]
        );
        if (links.length > 0 && links[0].ativo && ["admin", "super_admin"].includes(links[0].cargo)) {
          isEditoraAdmin = true;
        }
      }
    }

    if (!isOwner && !isEditoraAdmin) {
      return res.status(403).json({ error: "Acesso negado às mensagens desta candidatura." });
    }

    const [msgs] = await pool.query(
      `SELECT m.*, u.nome AS remetente_nome
       FROM candidatura_mensagens m
       JOIN usuarios u ON u.id = m.id_remetente
       WHERE m.id_candidatura = ?
       ORDER BY m.created_at ASC`,
      [candId]
    );
    return res.json(msgs);
  } catch (error) {
    console.error("Erro ao listar mensagens de candidatura:", error);
    return res.status(500).json({ error: "Erro ao listar mensagens." });
  }
});

router.post("/:id/mensagens", verifyToken, async (req, res) => {
  const candId = Number(req.params.id);
  const { mensagem } = req.body || {};
  if (!mensagem || !String(mensagem).trim()) {
    return res.status(400).json({ error: "Escreva uma mensagem." });
  }

  try {
    const [cands] = await pool.query("SELECT * FROM candidaturas_escritoras WHERE id = ?", [candId]);
    if (cands.length === 0) return res.status(404).json({ error: "Candidatura não encontrada." });
    const cand = cands[0];

    const isOwner = Number(cand.id_usuario) === Number(req.user.id);
    let isEditoraAdmin = Boolean(req.user.is_super_admin);
    if (!isOwner && !isEditoraAdmin) {
      const empresaHeader = Number(req.header("x-empresa-id"));
      if (empresaHeader && (!cand.id_empresa || Number(cand.id_empresa) === empresaHeader)) {
        const [links] = await pool.query(
          "SELECT cargo, ativo FROM usuario_empresa WHERE id_usuario = ? AND id_empresa = ?",
          [req.user.id, empresaHeader]
        );
        if (links.length > 0 && links[0].ativo && ["admin", "super_admin"].includes(links[0].cargo)) {
          isEditoraAdmin = true;
        }
      }
    }

    if (!isOwner && !isEditoraAdmin) {
      return res.status(403).json({ error: "Sem permissão para enviar mensagem nesta candidatura." });
    }

    const [result] = await pool.query(
      "INSERT INTO candidatura_mensagens (id_candidatura, id_remetente, mensagem) VALUES (?, ?, ?)",
      [candId, req.user.id, String(mensagem).trim()]
    );

    return res.status(201).json({
      id: result.insertId,
      id_candidatura: candId,
      id_remetente: req.user.id,
      mensagem: String(mensagem).trim(),
    });
  } catch (error) {
    console.error("Erro ao enviar mensagem de candidatura:", error);
    return res.status(500).json({ error: "Erro ao enviar mensagem." });
  }
});

module.exports = router;

