const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant, requireRole } = require("../middlewares/tenant");

const router = express.Router();
router.use(verifyToken, requireTenant);

// Listar textos da base atual
router.get("/", async (req, res) => {
  const { id_publicacao, id_edicao, status, idioma } = req.query;

  try {
    let sql = `
      SELECT t.*, u.nome AS autor_nome
      FROM textos t
      JOIN usuarios u ON u.id = t.id_autor
      WHERE t.id_empresa = ?
    `;
    const params = [req.tenant.id_empresa];

    if (id_publicacao) {
      sql += " AND t.id_publicacao = ?";
      params.push(id_publicacao);
    }
    if (id_edicao) {
      sql += " AND t.id_edicao = ?";
      params.push(id_edicao);
    }
    if (status) {
      sql += " AND t.status = ?";
      params.push(status);
    }
    if (idioma) {
      sql += " AND t.idioma = ?";
      params.push(idioma);
    }

    sql += " ORDER BY t.created_at DESC";
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar textos:", error);
    return res.status(500).json({ error: "Erro ao listar textos." });
  }
});

// Criar ou enviar texto
router.post("/", async (req, res) => {
  const {
    id_publicacao,
    id_edicao,
    titulo,
    subtitulo,
    conteudo,
    idioma = "pt-BR",
    gratuito = 1,
    exclusivo_assinantes = 0,
    preco_avulso = 0,
    tempo_leitura_min,
    status = "rascunho",
  } = req.body;

  if (!id_publicacao || !titulo || !conteudo) {
    return res.status(400).json({
      error: "Campos obrigatórios: id_publicacao, titulo e conteudo.",
    });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO textos
         (id_empresa, id_publicacao, id_edicao, id_autor, titulo, subtitulo, conteudo,
          idioma, gratuito, exclusivo_assinantes, preco_avulso, tempo_leitura_min, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.tenant.id_empresa,
        id_publicacao,
        id_edicao || null,
        req.user.id,
        titulo,
        subtitulo || null,
        conteudo,
        idioma,
        gratuito,
        exclusivo_assinantes,
        preco_avulso,
        tempo_leitura_min || null,
        status,
      ]
    );

    return res.status(201).json({
      message: "Texto salvo com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar texto:", error);
    return res.status(500).json({ error: "Erro ao criar texto." });
  }
});

// Revisão editorial (aprovar, rejeitar ou publicar)
router.patch("/:id/revisao", requireRole("admin"), async (req, res) => {
  const { id } = req.params;
  const { status, motivo_rejeicao } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE textos
       SET status = ?,
           revisado_por = ?,
           motivo_rejeicao = ?,
           publicado_em = IF(? = 'publicado' AND publicado_em IS NULL, NOW(), publicado_em)
       WHERE id = ? AND id_empresa = ?`,
      [status, req.user.id, motivo_rejeicao || null, status, id, req.tenant.id_empresa]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Texto não encontrado." });
    }

    return res.json({ message: "Revisão registrada com sucesso!" });
  } catch (error) {
    console.error("Erro ao revisar texto:", error);
    return res.status(500).json({ error: "Erro ao revisar texto." });
  }
});

// Adicionar tradução multilíngue para um texto
router.post("/:id/traducoes", async (req, res) => {
  const { id } = req.params;
  const { idioma, titulo, subtitulo, conteudo } = req.body;

  if (!idioma || !titulo || !conteudo) {
    return res.status(400).json({
      error: "Campos obrigatórios: idioma, titulo e conteudo.",
    });
  }

  try {
    await pool.query(
      `INSERT INTO texto_traducoes (id_empresa, id_texto, idioma, titulo, subtitulo, conteudo)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         titulo = VALUES(titulo),
         subtitulo = VALUES(subtitulo),
         conteudo = VALUES(conteudo)`,
      [req.tenant.id_empresa, id, idioma, titulo, subtitulo || null, conteudo]
    );

    return res.status(201).json({ message: "Tradução salva com sucesso!" });
  } catch (error) {
    console.error("Erro ao salvar tradução:", error);
    return res.status(500).json({ error: "Erro ao salvar tradução." });
  }
});

module.exports = router;

