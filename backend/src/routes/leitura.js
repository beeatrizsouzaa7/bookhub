const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant } = require("../middlewares/tenant");

const router = express.Router();
router.use(verifyToken, requireTenant);

// Listar listas de leitura do usuário na base atual
router.get("/listas", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM listas_leitura WHERE id_empresa = ? AND id_usuario = ? ORDER BY created_at DESC",
      [req.tenant.id_empresa, req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar listas de leitura:", error);
    return res.status(500).json({ error: "Erro ao listar listas de leitura." });
  }
});

// Criar lista de leitura
router.post("/listas", async (req, res) => {
  const { nome, descricao, publica = 1 } = req.body;
  if (!nome) {
    return res.status(400).json({ error: "Informe o nome da lista." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO listas_leitura (id_empresa, id_usuario, nome, descricao, publica)
       VALUES (?, ?, ?, ?, ?)`,
      [req.tenant.id_empresa, req.user.id, nome, descricao || null, publica]
    );

    return res.status(201).json({
      message: "Lista criada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar lista:", error);
    return res.status(500).json({ error: "Erro ao criar lista." });
  }
});

// Adicionar item à lista de leitura
router.post("/listas/:id/itens", async (req, res) => {
  const { id } = req.params;
  const { id_texto, id_edicao, progresso_percentual = 0, lido = 0 } = req.body;

  if (!id_texto && !id_edicao) {
    return res.status(400).json({ error: "Informe id_texto ou id_edicao." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO lista_leitura_itens
         (id_empresa, id_lista, id_texto, id_edicao, progresso_percentual, lido)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.tenant.id_empresa, id, id_texto || null, id_edicao || null, progresso_percentual, lido]
    );

    return res.status(201).json({
      message: "Item adicionado à lista!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao adicionar item à lista:", error);
    return res.status(500).json({ error: "Erro ao adicionar item à lista." });
  }
});

// Avaliar texto ou publicação (nota 1 a 5)
router.post("/avaliacoes", async (req, res) => {
  const { id_texto, id_publicacao, nota, comentario } = req.body;

  if ((!id_texto && !id_publicacao) || !nota) {
    return res.status(400).json({ error: "Informe nota e id_texto ou id_publicacao." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO avaliacoes (id_empresa, id_usuario, id_texto, id_publicacao, nota, comentario)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.tenant.id_empresa, req.user.id, id_texto || null, id_publicacao || null, nota, comentario || null]
    );

    return res.status(201).json({
      message: "Avaliação registrada!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao registrar avaliação:", error);
    return res.status(500).json({ error: "Erro ao registrar avaliação." });
  }
});

// Seguir escritor ou publicação
router.post("/seguir", async (req, res) => {
  const { id_autor_seguido, id_publicacao_seguida } = req.body;

  if (!id_autor_seguido && !id_publicacao_seguida) {
    return res.status(400).json({
      error: "Informe id_autor_seguido ou id_publicacao_seguida.",
    });
  }

  try {
    await pool.query(
      `INSERT INTO seguidores (id_empresa, id_seguidor, id_autor_seguido, id_publicacao_seguida)
       VALUES (?, ?, ?, ?)`,
      [req.tenant.id_empresa, req.user.id, id_autor_seguido || null, id_publicacao_seguida || null]
    );

    return res.status(201).json({ message: "Seguindo com sucesso!" });
  } catch (error) {
    console.error("Erro ao seguir:", error);
    return res.status(500).json({ error: "Erro ao seguir." });
  }
});

module.exports = router;

