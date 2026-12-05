const { validarCedula, setCorsHeaders } = require('../_validator');

module.exports = (req, res) => {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    const rawCedula = Array.isArray(req.query?.cedula)
      ? req.query.cedula[0]
      : req.query?.cedula;
    return res.status(200).json(validarCedula(rawCedula));
  }

  if (req.method === 'POST') {
    let body = req.body;

    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = null;
      }
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        codigoEstado: 'SOLICITUD_INVALIDA',
        mensaje: "Debe enviar un cuerpo JSON válido con el campo 'cedula'."
      });
    }

    return res.status(200).json(validarCedula(body.cedula));
  }

  return res.status(405).json({
    codigoEstado: 'METODO_NO_PERMITIDO',
    mensaje: 'Use GET o POST.'
  });
};
