const { setCorsHeaders } = require('./_validator');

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

  return res.status(200).json({
    status: 'ok',
    servicio: 'Validador de Cédula Dominicana (Módulo 10)',
    timestampUtc: new Date().toISOString()
  });
};
