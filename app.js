const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const csrf = require('csurf');

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set('view engine', 'ejs');

app.use('/attack', express.static(path.join(__dirname, 'public')));

let user = {
  id: 1,
  email: 'user@example.com'
};

app.get('/vuln', (req, res) => {
  res.render('profile', { email: user.email, action: '/vuln/update-email' });
});

app.post('/vuln/update-email', (req, res) => {
  user.email = req.body.email;
  res.redirect('/vuln');
});

const csrfProtection = csrf({ cookie: true });

app.get('/', csrfProtection, (req, res) => {
  res.render('profile', {
    email: user.email,
    action: '/update-email',
    csrfToken: req.csrfToken()
  });
});

app.post('/update-email', csrfProtection, (req, res) => {
  user.email = req.body.email;
  res.redirect('/');
});

app.use((err, req, res, next) => {
  if (err && (err.code === 'RXj6qBJU-chyajQftK1E_ASzf2tjfrxACiUE' || err.name === 'ForbiddenError')) {
    return res.status(403).send('Forbidden - invalid CSRF token');
  }
  next(err);
});

app.listen(3000, () => console.log('Сервер запущен на http://localhost:3000'));
