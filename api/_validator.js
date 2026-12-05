const LONGITUD_CEDULA = 11;

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function crearError(codigoEstado, mensaje, cedulaIngresada, cedulaNormalizada = null, cedulaFormateada = null) {
  return {
    esValida: false,
    codigoEstado,
    mensaje,
    cedulaIngresada,
    cedulaNormalizada,
    cedulaFormateada,
    digitoVerificadorIngresado: null,
    digitoVerificadorEsperado: null,
    sumaPonderada: null,
    residuoModulo10: null,
    pasosCalculo: []
  };
}

function validarCedula(cedula) {
  const texto = cedula === null || cedula === undefined ? '' : String(cedula);
  const ingresada = texto.trim();

  if (!ingresada) {
    return crearError(
      'CEDULA_VACIA',
      'Debe ingresar un número de cédula dominicana.',
      ingresada
    );
  }

  if (!/^[0-9-\s]+$/.test(ingresada)) {
    return crearError(
      'CARACTERES_INVALIDOS',
      'La cédula solo debe contener dígitos numéricos y guiones opcionales (formato XXX-XXXXXXX-X).',
      ingresada
    );
  }

  const digitos = ingresada.replace(/[^0-9]/g, '');
  if (digitos.length !== LONGITUD_CEDULA) {
    return crearError(
      'LONGITUD_INVALIDA',
      `La cédula dominicana debe contener exactamente 11 dígitos (se ingresaron ${digitos.length}).`,
      ingresada
    );
  }

  const formateada = `${digitos.slice(0, 3)}-${digitos.slice(3, 10)}-${digitos.slice(10)}`;

  if (digitos === '00000000000') {
    return crearError(
      'CEDULA_CEROS',
      'La cédula 000-0000000-0 es inválida.',
      ingresada,
      digitos,
      formateada
    );
  }

  const pasosCalculo = [];
  let suma = 0;

  for (let i = 0; i < LONGITUD_CEDULA - 1; i += 1) {
    const peso = i % 2 === 0 ? 1 : 2;
    const digito = Number(digitos[i]);
    const producto = digito * peso;
    const valorReducido = producto >= 10 ? Math.floor(producto / 10) + (producto % 10) : producto;

    suma += valorReducido;
    pasosCalculo.push({
      posicion: i + 1,
      digito,
      peso,
      producto,
      valorReducido
    });
  }

  const residuo = suma % 10;
  const digitoEsperado = (10 - residuo) % 10;
  const digitoIngresado = Number(digitos[10]);
  const esValida = digitoIngresado === digitoEsperado;

  const codigoEstado = esValida ? 'VALIDA' : 'DIGITO_VERIFICADOR_INVALIDO';
  const mensaje = esValida
    ? `La cédula ${formateada} es VÁLIDA según el algoritmo del módulo 10.`
    : `La cédula ${formateada} es INVÁLIDA. El dígito verificador ingresado es ${digitoIngresado}, pero según el módulo 10 debería ser ${digitoEsperado}.`;

  return {
    esValida,
    codigoEstado,
    mensaje,
    cedulaIngresada: ingresada,
    cedulaNormalizada: digitos,
    cedulaFormateada: formateada,
    digitoVerificadorIngresado: digitoIngresado,
    digitoVerificadorEsperado: digitoEsperado,
    sumaPonderada: suma,
    residuoModulo10: residuo,
    pasosCalculo
  };
}

module.exports = {
  validarCedula,
  setCorsHeaders
};
