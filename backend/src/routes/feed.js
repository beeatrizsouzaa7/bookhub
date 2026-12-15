const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");

const router = express.Router();

// Feed público global (estilo Pinterest / For You) reunindo conteúdos de todas as editoras ativas
router.get("/", async (req, res) => {
  const { tipo, q, id_empresa } = req.query;

  try {
    let pubSql = `
      SELECT p.id, p.id_empresa, p.nome, p.slug, p.tipo, p.descricao, p.idioma_principal,
             p.capa_url, p.logo_url, p.cor_primaria, p.cor_secundaria, p.monetizacao_tipo,
             p.created_at, e.nome AS nome_editora, u.nome AS criador_nome
      FROM publicacoes p
      JOIN empresas e ON e.id = p.id_empresa
      JOIN usuarios u ON u.id = p.id_criador
      WHERE e.ativo = 1
    `;
    const pubParams = [];

    if (tipo && tipo !== "todos") {
      pubSql += " AND p.tipo = ?";
      pubParams.push(tipo);
    }
    if (id_empresa) {
      pubSql += " AND p.id_empresa = ?";
      pubParams.push(Number(id_empresa));
    }
    if (q && q.trim()) {
      const like = `%${q.trim()}%`;
      pubSql += " AND (p.nome LIKE ? OR p.descricao LIKE ? OR e.nome LIKE ? OR u.nome LIKE ?)";
      pubParams.push(like, like, like, like);
    }

    pubSql += " ORDER BY p.created_at DESC LIMIT 60";
    const [publicacoes] = await pool.query(pubSql, pubParams);

    let edicoes = [];
    try {
      const [edRows] = await pool.query(`
        SELECT ed.id, ed.id_empresa, ed.id_publicacao, ed.numero_edicao, ed.titulo,
               ed.resumo, ed.capa_url, ed.status, ed.created_at,
               p.nome AS publicacao_nome, p.tipo AS publicacao_tipo, e.nome AS nome_editora
        FROM edicoes ed
        JOIN publicacoes p ON p.id = ed.id_publicacao
        JOIN empresas e ON e.id = ed.id_empresa
        WHERE e.ativo = 1 AND ed.status = 'publicado'
        ORDER BY ed.created_at DESC
        LIMIT 24
      `);
      edicoes = edRows;
    } catch (_) {}

    const [editoras] = await pool.query(`
      SELECT e.id, e.nome, e.razao_social,
             (SELECT COUNT(*) FROM publicacoes p WHERE p.id_empresa = e.id) AS total_publicacoes,
             (SELECT COUNT(*) FROM usuario_empresa ue WHERE ue.id_empresa = e.id AND ue.ativo = 1) AS total_membros
      FROM empresas e
      WHERE e.ativo = 1
      ORDER BY total_publicacoes DESC, e.nome ASC
      LIMIT 30
    `);

    let categorias = [];
    try {
      const [catRows] = await pool.query(`
        SELECT DISTINCT c.nome, c.slug
        FROM categorias c
        JOIN empresas e ON e.id = c.id_empresa
        WHERE e.ativo = 1
        ORDER BY c.nome ASC
        LIMIT 30
      `);
      categorias = catRows;
    } catch (_) {}

    return res.json({
      publicacoes,
      edicoes,
      editoras,
      categorias,
    });
  } catch (error) {
    console.error("Erro ao carregar feed global:", error);
    return res.status(500).json({ error: "Erro ao carregar feed de descoberta." });
  }
});

// Busca perfis públicos de leitoras e autoras por nome ou @usuario/email
router.get("/perfis", async (req, res) => {
  const q = String(req.query.q || "").trim().replace(/^@/, "");
  if (q.length < 2) return res.json([]);

  try {
    const like = `%${q}%`;
    const [rows] = await pool.query(
      `SELECT id, nome, email, tipo_perfil
       FROM usuarios
       WHERE ativo = 1 AND (nome LIKE ? OR email LIKE ?)
       ORDER BY nome ASC
       LIMIT 15`,
      [like, like]
    );
    const results = rows.map((u) => {
      const handle = `@${(u.email || u.nome || "usuario").split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "")}`;
      return {
        id: u.id,
        nome: u.nome,
        username: handle,
        tipo_perfil: u.tipo_perfil || "leitora",
      };
    });
    return res.json(results);
  } catch (error) {
    console.error("Erro ao buscar perfis:", error);
    return res.status(500).json({ error: "Erro ao buscar perfis." });
  }
});

// Salva dados públicos do perfil da usuária autenticada para exibição entre sessões/navegadores
router.put("/meu-perfil", verifyToken, async (req, res) => {
  try {
    const payload = JSON.stringify(req.body || {});
    await pool.query(
      `INSERT INTO perfis_publicos (id_usuario, dados)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE dados = VALUES(dados)`,
      [req.user.id, payload]
    );
    return res.json({ ok: true });
  } catch (error) {
    console.error("Erro ao salvar perfil público:", error);
    return res.status(500).json({ error: "Erro ao salvar perfil público." });
  }
});

// Carrega perfil público por ID ou nome
router.get("/perfil", async (req, res) => {
  try {
    const { id, nome } = req.query;
    let userRow = null;
    if (id && !Number.isNaN(Number(id))) {
      const [uRows] = await pool.query(
        "SELECT id, nome, email, tipo_perfil FROM usuarios WHERE id = ? AND ativo = 1",
        [Number(id)]
      );
      userRow = uRows[0] || null;
    } else if (nome && String(nome).trim()) {
      const [uRows] = await pool.query(
        "SELECT id, nome, email, tipo_perfil FROM usuarios WHERE nome = ? AND ativo = 1 LIMIT 1",
        [String(nome).trim()]
      );
      userRow = uRows[0] || null;
    }

    if (!userRow) return res.status(404).json({ error: "Perfil não encontrado." });

    const [pRows] = await pool.query(
      "SELECT dados FROM perfis_publicos WHERE id_usuario = ?",
      [userRow.id]
    );
    let dados = {};
    if (pRows[0]?.dados) {
      try {
        dados = JSON.parse(pRows[0].dados) || {};
      } catch (_) {}
    }

    const handle = `@${(userRow.email || userRow.nome || "usuario").split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "")}`;
    let seguidores = 0;
    let seguindo = 0;
    let seguidoresList = [];
    let seguindoList = [];
    try {
      const [segRows] = await pool.query(
        `SELECT u.id, u.nome, u.email, u.tipo_perfil
         FROM seguidores_perfis sp
         JOIN usuarios u ON u.id = sp.id_seguidor
         WHERE sp.id_seguido = ?`,
        [userRow.id]
      );
      const [sdoRows] = await pool.query(
        `SELECT u.id, u.nome, u.email, u.tipo_perfil
         FROM seguidores_perfis sp
         JOIN usuarios u ON u.id = sp.id_seguido
         WHERE sp.id_seguidor = ?`,
        [userRow.id]
      );
      seguidoresList = segRows.map((r) => ({
        key: `autor-${r.nome}`,
        id: r.id,
        nome: r.nome,
        tipo: r.tipo_perfil || "leitora",
        extra: `@${(r.email || r.nome || "usuario").split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "")}`,
      }));
      seguindoList = sdoRows.map((r) => ({
        key: `autor-${r.nome}`,
        id: r.id,
        nome: r.nome,
        tipo: r.tipo_perfil || "leitora",
        extra: `@${(r.email || r.nome || "usuario").split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "")}`,
      }));
      seguidores = seguidoresList.length;
      seguindo = seguindoList.length;
    } catch (_) {}

    return res.json({
      id: userRow.id,
      nome: dados.nomeExibicao || userRow.nome,
      username: dados.username || handle,
      tipo_perfil: userRow.tipo_perfil || "leitora",
      bio: dados.bio || "",
      cor: dados.corAvatar || "#9E4B28",
      fotoPerfil: dados.fotoPerfil || "",
      bannerUrl: dados.bannerUrl || "",
      posts: Array.isArray(dados.posts) ? dados.posts : [],
      tastes: Array.isArray(dados.tastes) ? dados.tastes : [],
      fichas: Array.isArray(dados.fichas) ? dados.fichas : [],
      seguidores,
      seguindo,
      seguidoresList,
      seguindoList,
    });
  } catch (error) {
    console.error("Erro ao carregar perfil público:", error);
    return res.status(500).json({ error: "Erro ao carregar perfil público." });
  }
});

// Seguir / deixar de seguir um perfil real
router.post("/seguir", verifyToken, async (req, res) => {
  try {
    const { id_seguido, nome_seguido } = req.body || {};
    let targetId = id_seguido && !Number.isNaN(Number(id_seguido)) ? Number(id_seguido) : null;
    if (!targetId && nome_seguido) {
      const [uRows] = await pool.query("SELECT id FROM usuarios WHERE nome = ? AND ativo = 1 LIMIT 1", [String(nome_seguido).trim()]);
      targetId = uRows[0]?.id || null;
    }
    if (!targetId || targetId === req.user.id) {
      return res.status(400).json({ error: "Perfil alvo inválido." });
    }

    const [exists] = await pool.query(
      "SELECT 1 FROM seguidores_perfis WHERE id_seguidor = ? AND id_seguido = ?",
      [req.user.id, targetId]
    );
    let seguindo = false;
    if (exists.length > 0) {
      await pool.query("DELETE FROM seguidores_perfis WHERE id_seguidor = ? AND id_seguido = ?", [req.user.id, targetId]);
      seguindo = false;
    } else {
      await pool.query("INSERT INTO seguidores_perfis (id_seguidor, id_seguido) VALUES (?, ?)", [req.user.id, targetId]);
      seguindo = true;
      try {
        const [[segRow]] = await pool.query("SELECT nome FROM usuarios WHERE id = ?", [req.user.id]);
        const segNome = segRow?.nome || "Alguém";
        await pool.query(
          "INSERT INTO notificacoes (id_usuario, tipo, mensagem) VALUES (?, 'seguidor', ?)",
          [targetId, `${segNome} começou a seguir você!`]
        );
      } catch (_) {}
    }
    const [[cntRow]] = await pool.query("SELECT COUNT(*) AS total FROM seguidores_perfis WHERE id_seguido = ?", [targetId]);
    return res.json({ seguindo, seguidores: Number(cntRow?.total || 0) });
  } catch (error) {
    console.error("Erro ao seguir perfil:", error);
    return res.status(500).json({ error: "Erro ao atualizar seguidor." });
  }
});

// Lista notificações da usuária autenticada
router.get("/notificacoes", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, tipo, mensagem, lida, created_at FROM notificacoes WHERE id_usuario = ? ORDER BY created_at DESC LIMIT 20",
      [req.user.id]
    );
    return res.json(rows.map((r) => ({ ...r, lida: Boolean(r.lida) })));
  } catch (error) {
    console.error("Erro ao listar notificações:", error);
    return res.status(500).json({ error: "Erro ao carregar notificações." });
  }
});

// Marca todas as notificações como lidas
router.post("/notificacoes/lidas", verifyToken, async (req, res) => {
  try {
    await pool.query("UPDATE notificacoes SET lida = 1 WHERE id_usuario = ?", [req.user.id]);
    return res.json({ ok: true });
  } catch (error) {
    console.error("Erro ao marcar notificações:", error);
    return res.status(500).json({ error: "Erro ao marcar notificações." });
  }
});

module.exports = router;

