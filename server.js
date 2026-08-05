// Servidor de entrada para hosts que necesitan un archivo .js concreto para
// arrancar la app (como el "Application startup file" del Node.js App Manager
// de Hostinger) en vez de poder correr un comando npm directo. Si tu panel sí
// permite configurar "npm start" como comando de arranque, usá eso en cambio
// (corre `next start` directamente) — es la opción recomendada porque es la
// misma ruta de arranque que ya se usa en desarrollo, sin intermediarios.
const { createServer } = require("http");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => handle(req, res)).listen(port, () => {
    console.log(`> Mady Pilates escuchando en el puerto ${port} (${dev ? "development" : "production"})`);
  });
});
