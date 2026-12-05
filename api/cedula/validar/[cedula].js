const { validarCedula, setCorsHeaders } = require('../../_validator');

module.exports = (req, res) => {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({
      codigoEstado: 'METODO_NO_PERMITIDO',
      mensaje: 'Use GET.'
    });
  }

  const rawCedula = Array.isArray(req.query?.cedula)
    ? req.query.cedula[0]
    : req.query?.cedula;

  return res.status(200).json(validarCedula(rawCedula));
};
