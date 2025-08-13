const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.MYSQL_DB

});

// Ruta test
app.get('/', (req, res) => {
  res.send('API funcionando');
});

// Registro
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Faltan datos' });

  try {
    const hashed = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashed]);
    res.status(201).json({ message: 'Usuario creado' });
  } catch (err) {
    res.status(500).json({ message: 'Error al registrar', error: err.message });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Faltan datos' });

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(400).json({ message: 'Usuario no encontrado' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: 'Contraseña incorrecta' });

    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_KEY, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: 'Error en login', error: err.message });
  }
});

const PORT = Number(process.env.API_PORT) || 3000;

app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));




const axios = require('axios');


const ADAFRUIT_USER = process.env.ADAFRUIT_USER;
const ADAFRUIT_KEY = process.env.ADAFRUIT_KEY;

const feedNames = ['sensor1', 'sensor2', 'sensor3', 'sensor4', 'sensor5', 'sensor6'];

// Ruta para obtener datos de todos los sensores
app.get('/sensors', async (req, res) => {
  try {
    const promises = feedNames.map(feedName => {
      const url = `https://io.adafruit.com/api/v2/${ADAFRUIT_USER}/feeds/${feedName}/data`;
      return axios.get(url, { headers: { 'X-AIO-Key': ADAFRUIT_KEY } })
        .then(response => ({ feedName, data: response.data }))
        .catch(() => ({ feedName, data: null }));
    });
    const results = await Promise.all(promises);
    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error obteniendo datos de sensores' });
  }
});




app.get('/sensors', async (req, res) => {
  try {
    const feedNames = ['sensor1', 'sensor2', 'sensor3', 'sensor4', 'sensor5', 'sensor6'];
    const promises = feedNames.map(feedName => {
      const url = `https://io.adafruit.com/api/v2/${ADAFRUIT_USER}/feeds/${feedName}/data`;
      return axios.get(url, { headers: { 'X-AIO-Key': ADAFRUIT_KEY } })
        .then(response => ({ feedName, data: response.data }))
        .catch(() => ({ feedName, data: null }));
    });

    const results = await Promise.all(promises);
    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener datos de sensores' });
  }
});
