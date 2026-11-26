const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const { authenticate } = require('./middleware/auth');
const { errorHandler } = require('./middleware/authorize');

const app = express();

// View layer (V of MVC)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(authenticate); // sets req.user (optional) and req.ability (always)

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api', require('./routes/api'));
app.use('/', require('./routes/web'));

app.use((req, res) => res.status(404).render('error', { title: 'Not found', status: 404, message: 'Page not found' }));
app.use(errorHandler); // Express 5 forwards async errors here automatically

module.exports = app;
