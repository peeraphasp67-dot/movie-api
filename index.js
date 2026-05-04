const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const swaggerUi = require('swagger-ui-express');

const openapi = require('./openapi');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = "mysecretkey";

// ================= DATABASE =================
const db = mysql.createPool({
  host: 'localhost',
  port: 3307,
  user: 'root',
  password: '',
  database: 'movie_management_api'
});

// ================= JWT =================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// ================= VALIDATION =================
const validateRegister = (req, res, next) => {
  const { fname, lname, username, email, password } = req.body;

  if (!fname || fname.length > 100) return res.status(400).json({ message: 'Invalid fname' });
  if (!lname || lname.length > 100) return res.status(400).json({ message: 'Invalid lname' });

  const usernameRegex = /^[a-z0-9_]{3,50}$/;
  if (!usernameRegex.test(username)) return res.status(400).json({ message: 'Invalid username' });

  if (!email.includes('@')) return res.status(400).json({ message: 'Invalid email' });
  if (!password || password.length < 8) return res.status(400).json({ message: 'Password too short' });

  next();
};

const validateLogin = (req, res, next) => {
  if (!req.body.username || !req.body.password) {
    return res.status(400).json({ message: 'Username & password required' });
  }
  next();
};

const validateMovie = (req, res, next) => {
  if (!req.body.title) {
    return res.status(400).json({ message: 'Title required' });
  }
  next();
};

// ================= ROOT =================
app.get('/', (req, res) => {
  res.send('Movie API is running 🎬');
});

// ================= MOVIES =================

// GET ALL
app.get('/movies', (req, res) => {
  db.query('SELECT * FROM movies', (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: 'Server error' });
    }
    res.json(result);
  });
});

// GET BY ID
app.get('/movies/:id', (req, res) => {
  db.query('SELECT * FROM movies WHERE id=?', [req.params.id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json(result[0]);
  });
});

// CREATE (🔥 FIX INSERT + DEBUG)
app.post('/movies', verifyToken, validateMovie, (req, res) => {
  const { title, director, genre } = req.body;

  console.log('BODY:', req.body);

  db.query(
    'INSERT INTO movies (title, director, genre) VALUES (?, ?, ?)',
    [
      title,
      director || null,
      genre || null
    ],
    (err, result) => {
      if (err) {
        console.log('SQL ERROR:', err); // 🔥 สำคัญ
        return res.status(500).json({
          message: 'Insert failed',
          error: err.message
        });
      }

      res.status(201).json({
        message: 'Movie created',
        id: result.insertId
      });
    }
  );
});

// UPDATE
app.put('/movies/:id', verifyToken, validateMovie, (req, res) => {
  const { title, director, genre } = req.body;

  db.query('SELECT * FROM movies WHERE id=?', [req.params.id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    db.query(
      'UPDATE movies SET title=?, director=?, genre=? WHERE id=?',
      [title, director || null, genre || null, req.params.id],
      (err2) => {
        if (err2) {
          console.log(err2);
          return res.status(500).json({ message: 'Update failed' });
        }

        res.json({ message: 'Updated' });
      }
    );
  });
});

// DELETE
app.delete('/movies/:id', verifyToken, (req, res) => {
  db.query('SELECT * FROM movies WHERE id=?', [req.params.id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    db.query('DELETE FROM movies WHERE id=?', [req.params.id], (err2) => {
      if (err2) {
        console.log(err2);
        return res.status(500).json({ message: 'Delete failed' });
      }

      res.json({ message: 'Deleted' });
    });
  });
});

// ================= AUTH =================

// REGISTER
app.post('/auth/register', validateRegister, async (req, res) => {
  const { fname, lname, username, email, password } = req.body;

  try {
    const hash = await bcrypt.hash(password, 10);

    db.query(
      'INSERT INTO users (fname, lname, username, email, password_hash) VALUES (?, ?, ?, ?, ?)',
      [fname, lname, username, email, hash],
      (err) => {
        if (err) {
          console.log(err);
          return res.status(400).json({ message: 'User already exists' });
        }

        res.status(201).json({ message: 'User registered' });
      }
    );
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// LOGIN
app.post('/auth/login', validateLogin, (req, res) => {
  const { username, password } = req.body;

  db.query('SELECT * FROM users WHERE username=?', [username], async (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result[0];
    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
      return res.status(401).json({ message: 'Wrong password' });
    }

    const token = jwt.sign({ id: user.id }, SECRET);

    res.json({
      token,
      user: {
        id: user.id,
        fname: user.fname,
        lname: user.lname,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  });
});

// ================= SWAGGER =================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

// ================= GLOBAL 404 =================
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// ================= START =================
app.listen(3000, () => {
  console.log('Server running http://localhost:3000');
});