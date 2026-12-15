const pool = require("./database");

async function initMultibaseTables() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS solicitacoes_editoras (
        id INT AUTO_INCREMENT PRIMARY KEY,
        id_usuario_solicitante INT NOT NULL,
        nome VARCHAR(150) NOT NULL,
        razao_social VARCHAR(200) NOT NULL,
        cnpj VARCHAR(20) NOT NULL,
        email VARCHAR(180) NOT NULL,
        descricao TEXT NULL,
        cor_identidade VARCHAR(20) DEFAULT '#9E4B28',
        status ENUM('aguardando_avaliacao', 'aprovada', 'recusada') NOT NULL DEFAULT 'aguardando_avaliacao',
        motivo_recusa TEXT NULL,
        id_empresa_criada INT NULL,
        avaliado_por INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_sol_ed_status (status),
        INDEX idx_sol_ed_user (id_usuario_solicitante)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS candidaturas_escritoras (
        id INT AUTO_INCREMENT PRIMARY KEY,
        id_usuario INT NOT NULL,
        id_empresa INT NULL,
        pseudonimo VARCHAR(120) NOT NULL,
        apresentacao TEXT NOT NULL,
        experiencia TEXT NULL,
        disponibilidade VARCHAR(180) NULL,
        generos VARCHAR(180) NULL,
        tipo_escrita VARCHAR(120) NULL,
        portfolio_url VARCHAR(255) NULL,
        texto_amostra LONGTEXT NULL,
        arquivo_nome VARCHAR(255) NULL,
        status ENUM('aguardando_avaliacao', 'em_analise', 'entrevista_contato', 'aprovada', 'recusada') NOT NULL DEFAULT 'aguardando_avaliacao',
        id_editora_avaliadora INT NULL,
        avaliado_por INT NULL,
        observacao_editora TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_cand_user (id_usuario),
        INDEX idx_cand_empresa (id_empresa),
        INDEX idx_cand_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS candidatura_mensagens (
        id INT AUTO_INCREMENT PRIMARY KEY,
        id_candidatura INT NOT NULL,
        id_remetente INT NOT NULL,
        mensagem TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_cand_msg_cand (id_candidatura)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS anotacoes_pessoais (
        id INT AUTO_INCREMENT PRIMARY KEY,
        id_usuario INT NOT NULL,
        titulo VARCHAR(255) NOT NULL,
        conteudo LONGTEXT NULL,
        categoria VARCHAR(60) NOT NULL DEFAULT 'diario_leitura',
        etiquetas TEXT NULL,
        cor VARCHAR(20) NOT NULL DEFAULT '#9E4B28',
        imagens LONGTEXT NULL,
        favorita TINYINT(1) NOT NULL DEFAULT 0,
        fixada TINYINT(1) NOT NULL DEFAULT 0,
        livro_titulo VARCHAR(200) NULL,
        livro_autora VARCHAR(160) NULL,
        livro_pagina VARCHAR(40) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_anot_user (id_usuario),
        INDEX idx_anot_cat (categoria)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS perfis_publicos (
        id_usuario INT PRIMARY KEY,
        dados LONGTEXT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS seguidores_perfis (
        id_seguidor INT NOT NULL,
        id_seguido INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id_seguidor, id_seguido)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS notificacoes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        id_usuario INT NOT NULL,
        tipo VARCHAR(50) NOT NULL DEFAULT 'geral',
        mensagem VARCHAR(255) NOT NULL,
        lida TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_notif_user (id_usuario)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  } catch (err) {
    console.error("Aviso ao inicializar tabelas multibase:", err.message);
  }
}

module.exports = { initMultibaseTables };

