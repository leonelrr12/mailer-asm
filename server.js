const express = require('express');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.use(express.json());

const API_KEY = process.env.SERVICE_API_KEY;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  }
});

app.post('/api/send-email', (req, res) => {
  const { to, subject, text, html } = req.body;
  const authHeader = req.headers['authorization'];

  if (!authHeader || authHeader !== `Bearer ${API_KEY}`) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  if (!to || !subject || (!text && !html)) {
    return res.status(400).json({ error: 'Faltan campos requeridos (to, subject, text/html)' });
  }

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to,
    subject,
    text,
    html
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error('Error al enviar correo:', error);
      return res.status(500).json({ error: 'Error interno al enviar el correo' });
    }
    return res.status(200).json({ message: 'Correo enviado con éxito', messageId: info.messageId });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor de correos corriendo en el puerto ${PORT}`);
});
