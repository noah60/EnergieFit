const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const https = require('https');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'energiefit-secret';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Token invalide ou expiré' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès interdit pour ce rôle' });
    }
    next();
  };
}

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'energiefit.sqlite');
const dbDirectory = path.dirname(dbPath);
if (!fs.existsSync(dbDirectory)) fs.mkdirSync(dbDirectory, { recursive: true });
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Unable to open SQLite database:', err);
    process.exit(1);
  }
});

const SPORTIF_USERNAME = process.env.SPORTIF_USERNAME || 'sportif';
const SPORTIF_PASSWORD = process.env.SPORTIF_PASSWORD || 'sportif123';
const COACH_USERNAME = process.env.COACH_USERNAME || 'coach';
const COACH_PASSWORD = process.env.COACH_PASSWORD || 'coach123';

const initialSportifs = [
  { nom: 'Olivier Bernard', objectif: 'Perte de poids', niveau: 'Débutant', coachId: 2 },
  { nom: 'Marie Claude', objectif: 'Gain musculaire', niveau: 'Intermédiaire', coachId: 1 },
  { nom: 'Jean Tremblay', objectif: 'Préparation marathon', niveau: 'Avancé', coachId: 2 }
];

const initialProgressions = [
  { sportifId: 1, progression: 35 },
  { sportifId: 2, progression: 60 },
  { sportifId: 3, progression: 75 }
];

const initialDemandes = [
  {
    nom: 'Bernard',
    prenom: 'Olivier',
    email: 'olivier.bernard@email.com',
    objectifSportif: 'Perte de poids',
    niveau: 'Débutant',
    coachId: 2,
    sportifId: 1,
    commentaire: 'Je souhaite un accompagnement progressif.',
    statut: 'En attente',
    dateDemande: new Date().toISOString()
  },
  {
    nom: 'Claude',
    prenom: 'Marie',
    email: 'marie.claude@email.com',
    objectifSportif: 'Gain muscululaire',
    niveau: 'Intermédiaire',
    coachId: 1,
    sportifId: 2,
    commentaire: 'Je veux renforcer ma masse musculaire.',
    statut: 'En attente',
    dateDemande: new Date().toISOString()
  }
];

function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function initDatabase() {
  await runAsync(`CREATE TABLE IF NOT EXISTS sportifs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    objectif TEXT,
    niveau TEXT,
    coachId INTEGER,
    email TEXT,
    commentaire TEXT,
    avatarUrl TEXT
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS progressions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sportifId INTEGER NOT NULL,
    progression INTEGER NOT NULL
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS demandes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    prenom TEXT NOT NULL,
    email TEXT NOT NULL,
    objectifSportif TEXT,
    niveau TEXT,
    coachId INTEGER NOT NULL,
    sportifId INTEGER,
    commentaire TEXT,
    statut TEXT NOT NULL,
    dateDemande TEXT
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    senderId INTEGER NOT NULL,
    receiverId INTEGER NOT NULL,
    content TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    isRead INTEGER DEFAULT 0
  )`);

  const sportifCount = await getAsync('SELECT COUNT(1) AS count FROM sportifs');
  if (!sportifCount || sportifCount.count === 0) {
    for (const sportif of initialSportifs) {
      await runAsync(
        'INSERT INTO sportifs (nom, objectif, niveau, coachId) VALUES (?, ?, ?, ?)',
        [sportif.nom, sportif.objectif, sportif.niveau, sportif.coachId]
      );
    }
  }

  const progressionCount = await getAsync('SELECT COUNT(1) AS count FROM progressions');
  if (!progressionCount || progressionCount.count === 0) {
    for (const progression of initialProgressions) {
      await runAsync(
        'INSERT INTO progressions (sportifId, progression) VALUES (?, ?)',
        [progression.sportifId, progression.progression]
      );
    }
  }

  const demandesCount = await getAsync('SELECT COUNT(1) AS count FROM demandes');
  if (!demandesCount || demandesCount.count === 0) {
    for (const demande of initialDemandes) {
      await runAsync(
        `INSERT INTO demandes (nom, prenom, email, objectifSportif, niveau, coachId, sportifId, commentaire, statut, dateDemande)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          demande.nom,
          demande.prenom,
          demande.email,
          demande.objectifSportif,
          demande.niveau,
          demande.coachId,
          demande.sportifId,
          demande.commentaire,
          demande.statut,
          demande.dateDemande
        ]
      );
    }
  }
}

function buildUpdateQuery(table, fields) {
  const keys = Object.keys(fields).filter(k => k !== 'id');
  const sets = keys.map(key => `${key} = ?`).join(', ');
  return { query: `UPDATE ${table} SET ${sets} WHERE id = ?`, values: [...keys.map(k => fields[k]), fields.id] };
}

// --- ROUTES ---
app.get('/api/sportifs', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const sportifs = await allAsync('SELECT * FROM sportifs');
    res.json(sportifs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load sportifs' });
  }
});

app.get('/api/sportifs/:id', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const sportif = await getAsync('SELECT * FROM sportifs WHERE id = ?', [id]);
    if (!sportif) return res.status(404).json({ message: 'Not found' });
    res.json(sportif);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load sportif' });
  }
});

app.post('/api/sportifs', authenticateToken, requireRole('coach'), async (req, res) => {
  try {
    const { nom, objectif, niveau, coachId, email, commentaire, avatarUrl } = req.body;
    const result = await runAsync(
      'INSERT INTO sportifs (nom, objectif, niveau, coachId, email, commentaire, avatarUrl) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nom, objectif, niveau, coachId, email, commentaire, avatarUrl]
    );
    const sportif = await getAsync('SELECT * FROM sportifs WHERE id = ?', [result.lastID]);
    res.status(201).json(sportif);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to create sportif' });
  }
});

app.put('/api/sportifs/:id', authenticateToken, requireRole('coach'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const fields = req.body;
    const updates = { ...fields, id };
    const { query, values } = buildUpdateQuery('sportifs', updates);
    await runAsync(query, values);
    const sportif = await getAsync('SELECT * FROM sportifs WHERE id = ?', [id]);
    if (!sportif) return res.status(404).json({ message: 'Not found' });
    res.json(sportif);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to update sportif' });
  }
});

app.delete('/api/sportifs/:id', authenticateToken, requireRole('coach'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await runAsync('DELETE FROM sportifs WHERE id = ?', [id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to delete sportif' });
  }
});

app.get('/api/progressions', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const sportifId = req.query.sportifId ? Number(req.query.sportifId) : undefined;
    const query = sportifId ? 'SELECT * FROM progressions WHERE sportifId = ?' : 'SELECT * FROM progressions';
    const params = sportifId ? [sportifId] : [];
    const progressions = await allAsync(query, params);
    res.json(progressions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load progressions' });
  }
});

app.get('/api/progressions/:id', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const progression = await getAsync('SELECT * FROM progressions WHERE id = ?', [id]);
    if (!progression) return res.status(404).json({ message: 'Not found' });
    res.json(progression);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load progression' });
  }
});

app.post('/api/progressions', authenticateToken, requireRole('coach'), async (req, res) => {
  try {
    const { sportifId, progression } = req.body;
    const result = await runAsync('INSERT INTO progressions (sportifId, progression) VALUES (?, ?)', [sportifId, progression]);
    const created = await getAsync('SELECT * FROM progressions WHERE id = ?', [result.lastID]);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to create progression' });
  }
});

app.put('/api/progressions/:id', authenticateToken, requireRole('coach'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const fields = req.body;
    const updates = { ...fields, id };
    const { query, values } = buildUpdateQuery('progressions', updates);
    await runAsync(query, values);
    const progression = await getAsync('SELECT * FROM progressions WHERE id = ?', [id]);
    if (!progression) return res.status(404).json({ message: 'Not found' });
    res.json(progression);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to update progression' });
  }
});

app.delete('/api/progressions/:id', authenticateToken, requireRole('coach'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await runAsync('DELETE FROM progressions WHERE id = ?', [id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to delete progression' });
  }
});

app.get('/api/demandes', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const coachId = req.query.coachId ? Number(req.query.coachId) : undefined;
    const sportifId = req.query.sportifId ? Number(req.query.sportifId) : undefined;
    let query = 'SELECT * FROM demandes';
    const params = [];
    if (coachId && sportifId) {
      query += ' WHERE coachId = ? AND sportifId = ?';
      params.push(coachId, sportifId);
    } else if (coachId) {
      query += ' WHERE coachId = ?';
      params.push(coachId);
    } else if (sportifId) {
      query += ' WHERE sportifId = ?';
      params.push(sportifId);
    }
    const demandes = await allAsync(query, params);
    res.json(demandes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load demandes' });
  }
});

app.get('/api/demandes/:id', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const demande = await getAsync('SELECT * FROM demandes WHERE id = ?', [id]);
    if (!demande) return res.status(404).json({ message: 'Not found' });
    res.json(demande);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load demande' });
  }
});

app.post('/api/demandes', authenticateToken, requireRole('sportif'), async (req, res) => {
  try {
    const {
      nom,
      prenom,
      email,
      objectifSportif,
      niveau,
      coachId,
      sportifId,
      commentaire,
      statut = 'En attente'
    } = req.body;
    const dateDemande = new Date().toISOString();
    const result = await runAsync(
      `INSERT INTO demandes (nom, prenom, email, objectifSportif, niveau, coachId, sportifId, commentaire, statut, dateDemande)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nom, prenom, email, objectifSportif, niveau, coachId, sportifId, commentaire, statut, dateDemande]
    );
    const created = await getAsync('SELECT * FROM demandes WHERE id = ?', [result.lastID]);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to create demande' });
  }
});

app.put('/api/demandes/:id', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const fields = req.body;
    const updates = { ...fields, id };
    const { query, values } = buildUpdateQuery('demandes', updates);
    await runAsync(query, values);
    const demande = await getAsync('SELECT * FROM demandes WHERE id = ?', [id]);
    if (!demande) return res.status(404).json({ message: 'Not found' });
    res.json(demande);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to update demande' });
  }
});

app.delete('/api/demandes/:id', authenticateToken, requireRole('coach'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await runAsync('DELETE FROM demandes WHERE id = ?', [id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to delete demande' });
  }
});

// --- MESSAGING ---
app.get('/api/messages', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const coachId = req.query.coachId ? Number(req.query.coachId) : undefined;
    const sportifId = req.query.sportifId ? Number(req.query.sportifId) : undefined;
    if (!coachId || !sportifId) return res.status(400).json({ message: 'coachId and sportifId required' });
    // messages between coach and sportif (either direction)
    const msgs = await allAsync(
      'SELECT * FROM messages WHERE (senderId = ? AND receiverId = ?) OR (senderId = ? AND receiverId = ?) ORDER BY createdAt ASC',
      [coachId, sportifId, sportifId, coachId]
    );
    res.json(msgs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load messages' });
  }
});

app.post('/api/messages', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const { senderId, receiverId, content } = req.body || {};
    if (!senderId || !receiverId || !content) return res.status(400).json({ message: 'Missing fields' });
    const createdAt = new Date().toISOString();
    const result = await runAsync('INSERT INTO messages (senderId, receiverId, content, createdAt) VALUES (?, ?, ?, ?)', [senderId, receiverId, content, createdAt]);
    const created = await getAsync('SELECT * FROM messages WHERE id = ?', [result.lastID]);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to send message' });
  }
});

app.put('/api/messages/:id/read', authenticateToken, requireRole('coach', 'sportif'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await runAsync('UPDATE messages SET isRead = 1 WHERE id = ?', [id]);
    const msg = await getAsync('SELECT * FROM messages WHERE id = ?', [id]);
    if (!msg) return res.status(404).json({ message: 'Not found' });
    res.json(msg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to mark message read' });
  }
});

app.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  if (username === SPORTIF_USERNAME && password === SPORTIF_PASSWORD) {
    const token = generateToken({ id: 1, username, role: 'sportif' });
    return res.json({ ok: true, token, role: 'sportif' });
  }

  if (username === COACH_USERNAME && password === COACH_PASSWORD) {
    const token = generateToken({ id: 2, username, role: 'coach' });
    return res.json({ ok: true, token, role: 'coach' });
  }

  return res.status(401).json({ ok: false, message: 'Identifiants invalides' });
});

// image helpers and routes (restricted to Unsplash domains)
function fetchImageAsBuffer(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error('Too many redirects'));
    try {
      https.get(url, (resp) => {
        if (resp.statusCode >= 300 && resp.statusCode < 400 && resp.headers.location) {
          return resolve(fetchImageAsBuffer(resp.headers.location, redirects + 1));
        }
        if (resp.statusCode !== 200) return reject(new Error('Status ' + resp.statusCode));
        const chunks = [];
        resp.on('data', (c) => chunks.push(c));
        resp.on('end', () => {
          const buffer = Buffer.concat(chunks);
          resolve({ buffer, contentType: resp.headers['content-type'] });
        });
      }).on('error', (err) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
}

app.post('/fetch-image', async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url || typeof url !== 'string') return res.status(400).json({ message: 'Missing url' });
    if (!url.includes('source.unsplash.com') && !url.includes('images.unsplash.com')) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const result = await fetchImageAsBuffer(url);
    const dataUrl = `data:${result.contentType || 'image/jpeg'};base64,${result.buffer.toString('base64')}`;
    res.json({ dataUrl });
  } catch (err) {
    console.error('fetch-image error', err);
    res.status(502).json({ message: 'Unable to fetch image' });
  }
});

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

app.get('/proxy-image', (req, res) => {
  const url = req.query.url;
  if (!url || typeof url !== 'string') return res.status(400).json({ message: 'Missing url' });
  if (!url.includes('source.unsplash.com') && !url.includes('images.unsplash.com')) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  try {
    https.get(url, (proxied) => {
      const contentType = proxied.headers['content-type'] || 'image/jpeg';
      res.setHeader('content-type', contentType);
      proxied.pipe(res);
    }).on('error', (err) => {
      console.error('Proxy error', err);
      res.status(502).end();
    });
  } catch (err) {
    console.error('Proxy exception', err);
    res.status(500).end();
  }
});

app.post('/save-image', async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url || typeof url !== 'string') return res.status(400).json({ message: 'Missing url' });
    if (!url.includes('source.unsplash.com') && !url.includes('images.unsplash.com')) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const result = await fetchImageAsBuffer(url);
    const buffer = result.buffer;
    const contentType = result.contentType || 'image/jpeg';
    const ext = (contentType.split('/')[1] || 'jpg').split(';')[0];
    const filename = `avatar-${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
    const filePath = path.join(uploadsDir, filename);
    fs.writeFileSync(filePath, buffer);
    const publicUrl = `${req.protocol}://${req.get('host')}/uploads/${filename}`;
    res.json({ url: publicUrl });
  } catch (err) {
    console.error('save-image error', err);
    res.status(502).json({ message: 'Unable to save image' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'energiefit-api' });
});

const port = process.env.PORT || 3000;
initDatabase()
  .then(() => app.listen(port, () => console.log(`Server listening on ${port}`)))
  .catch(err => {
    console.error('Database initialization failed', err);
    process.exit(1);
  });
