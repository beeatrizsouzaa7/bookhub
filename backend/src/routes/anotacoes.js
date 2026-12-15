const express = require("express");
const router = express.Router();
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");

router.use(verifyToken);

function parseJsonArray(val) {
  if (Array.isArray(val)) return val;
  if (!val || typeof val !== "string") return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function serializeNote(row) {
  return {
    id: row.id,
    id_usuario: row.id_usuario,
    titulo: row.titulo,
    conteudo: row.conteudo || "",
    categoria: row.categoria || "diario_leitura",
    etiquetas: parseJsonArray(row.etiquetas),
    cor: row.cor || "#9E4B28",
    imagens: parseJsonArray(row.imagens),
    favorita: Boolean(row.favorita),
    fixada: Boolean(row.fixada),
    livro_titulo: row.livro_titulo || "",
    livro_autora: row.livro_autora || "",
    livro_pagina: row.livro_pagina || "",
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// GET /api/anotacoes - Lista apenas as anotações privadas da usuária autenticada
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM anotacoes_pessoais
       WHERE id_usuario = ?
       ORDER BY fixada DESC, updated_at DESC`,
      [req.user.id]
    );
    res.json(rows.map(serializeNote));
  } catch (error) {
    console.error("Erro ao listar anotações pessoais:", error);
    res.status(500).json({ error: "Erro ao carregar anotações pessoais." });
  }
});

// POST /api/anotacoes - Cria nova anotação vinculada à usuária autenticada
router.post("/", async (req, res) => {
  try {
    const {
      titulo,
      conteudo = "",
      categoria = "diario_leitura",
      etiquetas = [],
      cor = "#9E4B28",
      imagens = [],
      favorita = false,
      fixada = false,
      livro_titulo = "",
      livro_autora = "",
      livro_pagina = "",
    } = req.body || {};

    if (!titulo || !String(titulo).trim()) {
      return res.status(400).json({ error: "O título da anotação é obrigatório." });
    }

    const [result] = await pool.query(
      `INSERT INTO anotacoes_pessoais
        (id_usuario, titulo, conteudo, categoria, etiquetas, cor, imagens, favorita, fixada, livro_titulo, livro_autora, livro_pagina)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        String(titulo).trim().slice(0, 255),
        String(conteudo || ""),
        String(categoria || "diario_leitura").slice(0, 60),
        JSON.stringify(Array.isArray(etiquetas) ? etiquetas : []),
        String(cor || "#9E4B28").slice(0, 20),
        JSON.stringify(Array.isArray(imagens) ? imagens : []),
        favorita ? 1 : 0,
        fixada ? 1 : 0,
        String(livro_titulo || "").slice(0, 200),
        String(livro_autora || "").slice(0, 160),
        String(livro_pagina || "").slice(0, 40),
      ]
    );

    const [rows] = await pool.query(
      "SELECT * FROM anotacoes_pessoais WHERE id = ? AND id_usuario = ?",
      [result.insertId, req.user.id]
    );
    res.status(201).json(serializeNote(rows[0]));
  } catch (error) {
    console.error("Erro ao criar anotação pessoal:", error);
    res.status(500).json({ error: "Erro ao salvar anotação pessoal." });
  }
});

// PUT /api/anotacoes/:id - Atualiza apenas se pertencer à usuária autenticada
router.put("/:id", async (req, res) => {
  try {
    const noteId = Number(req.params.id);
    if (!noteId) return res.status(400).json({ error: "ID inválido." });

    const [existing] = await pool.query(
      "SELECT id FROM anotacoes_pessoais WHERE id = ? AND id_usuario = ?",
      [noteId, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: "Anotação não encontrada ou sem permissão." });
    }

    const {
      titulo,
      conteudo = "",
      categoria = "diario_leitura",
      etiquetas = [],
      cor = "#9E4B28",
      imagens = [],
      favorita = false,
      fixada = false,
      livro_titulo = "",
      livro_autora = "",
      livro_pagina = "",
    } = req.body || {};

    if (!titulo || !String(titulo).trim()) {
      return res.status(400).json({ error: "O título da anotação é obrigatório." });
    }

    await pool.query(
      `UPDATE anotacoes_pessoais
       SET titulo = ?, conteudo = ?, categoria = ?, etiquetas = ?, cor = ?, imagens = ?,
           favorita = ?, fixada = ?, livro_titulo = ?, livro_autora = ?, livro_pagina = ?
       WHERE id = ? AND id_usuario = ?`,
      [
        String(titulo).trim().slice(0, 255),
        String(conteudo || ""),
        String(categoria || "diario_leitura").slice(0, 60),
        JSON.stringify(Array.isArray(etiquetas) ? etiquetas : []),
        String(cor || "#9E4B28").slice(0, 20),
        JSON.stringify(Array.isArray(imagens) ? imagens : []),
        favorita ? 1 : 0,
        fixada ? 1 : 0,
        String(livro_titulo || "").slice(0, 200),
        String(livro_autora || "").slice(0, 160),
        String(livro_pagina || "").slice(0, 40),
        noteId,
        req.user.id,
      ]
    );

    const [rows] = await pool.query(
      "SELECT * FROM anotacoes_pessoais WHERE id = ? AND id_usuario = ?",
      [noteId, req.user.id]
    );
    res.json(serializeNote(rows[0]));
  } catch (error) {
    console.error("Erro ao atualizar anotação pessoal:", error);
    res.status(500).json({ error: "Erro ao atualizar anotação pessoal." });
  }
});

// DELETE /api/anotacoes/:id - Exclui apenas se pertencer à usuária autenticada
router.delete("/:id", async (req, res) => {
  try {
    const noteId = Number(req.params.id);
    if (!noteId) return res.status(400).json({ error: "ID inválido." });

    const [result] = await pool.query(
      "DELETE FROM anotacoes_pessoais WHERE id = ? AND id_usuario = ?",
      [noteId, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Anotação não encontrada ou sem permissão." });
    }
    res.json({ ok: true, id: noteId });
  } catch (error) {
    console.error("Erro ao excluir anotação pessoal:", error);
    res.status(500).json({ error: "Erro ao excluir anotação pessoal." });
  }
});

module.exports = router;

