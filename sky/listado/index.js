`
  <p>Hola ${nombre}, este es tu código QR:</p>
  <img src="${qr}" />
  <p>Escanea este código el día del evento.</p>
`




const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const qrcode = require("qrcode");
const nodemailer = require("nodemailer");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const registros = []; // Guardado temporal en memoria

app.post("/api/registro", async (req, res) => {
  const { nombre, email } = req.body;
  const id = uuidv4();
  const checkinLink = `http://localhost:3000/api/checkin?id=${id}`;
const qr = await qrcode.toDataURL(checkinLink); // esta genera el QR en base64
console.log("QR generado:", qr);


  registros.push({ id, nombre, email, checkIn: false });

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "tucorreo@gmail.com",         // Cambia esto
      pass: "clave_de_aplicacion",        // Usa una clave de aplicación segura
    },
  });

  await transporter.sendMail({
    from: '"Evento QR" <tucorreo@gmail.com>',
    to: email,
    subject: "Tu entrada al evento",
    html: `<p>Hola ${nombre}, este es tu código QR:</p><img src="${qr}" /><p>Escanea este código el día del evento.</p>`,
  });

  res.json({ message: "Formulario recibido. Revisa tu email con el QR." });
});

app.get("/api/checkin", (req, res) => {
  const { id } = req.query;
  const registro = registros.find(r => r.id === id);

  if (!registro) return res.send("QR inválido.");
  if (registro.checkIn) return res.send(`⚠️ Ya hiciste check-in, ${registro.nombre}.`);

  registro.checkIn = true;
  res.send(`✅ Check-in correcto, bienvenido ${registro.nombre}`);
});

app.listen(3000, () => console.log("🚀 Servidor en http://localhost:3000"));
