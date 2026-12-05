using ValidadorCedula.Web.Models;

namespace ValidadorCedula.Web.Services;

/// <summary>
/// Validador de la Cédula de Identidad y Electoral dominicana mediante el algoritmo Módulo 10.
/// </summary>
public sealed class CedulaModulo10Validator
{
    private const int LongitudCedula = 11;

    /// <summary>
    /// Valida el formato y el dígito verificador de una cédula dominicana usando el algoritmo Módulo 10.
    /// </summary>
    public ValidacionCedulaResponse Validar(string? cedula)
    {
        var ingresada = cedula?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(ingresada))
        {
            return CrearError(
                codigoEstado: "CEDULA_VACIA",
                mensaje: "Debe ingresar un número de cédula dominicana.",
                cedulaIngresada: ingresada);
        }

        foreach (var c in ingresada)
        {
            if (!char.IsAsciiDigit(c) && c != '-' && c != ' ')
            {
                return CrearError(
                    codigoEstado: "CARACTERES_INVALIDOS",
                    mensaje: "La cédula solo debe contener dígitos numéricos y guiones opcionales (formato XXX-XXXXXXX-X).",
                    cedulaIngresada: ingresada);
            }
        }

        var digitos = new string(ingresada.Where(char.IsAsciiDigit).ToArray());
        if (digitos.Length != LongitudCedula)
        {
            return CrearError(
                codigoEstado: "LONGITUD_INVALIDA",
                mensaje: $"La cédula dominicana debe contener exactamente 11 dígitos (se ingresaron {digitos.Length}).",
                cedulaIngresada: ingresada);
        }

        var formateada = $"{digitos[..3]}-{digitos[3..10]}-{digitos[10]}";

        if (digitos == "00000000000")
        {
            return CrearError(
                codigoEstado: "CEDULA_CEROS",
                mensaje: "La cédula 000-0000000-0 es inválida.",
                cedulaIngresada: ingresada,
                cedulaNormalizada: digitos,
                cedulaFormateada: formateada);
        }

        var pasos = new List<PasoModulo10>(LongitudCedula - 1);
        var suma = 0;

        for (var i = 0; i < LongitudCedula - 1; i++)
        {
            var peso = (i % 2 == 0) ? 1 : 2;
            var digito = digitos[i] - '0';
            var producto = digito * peso;
            var valorReducido = producto >= 10 ? (producto / 10) + (producto % 10) : producto;

            suma += valorReducido;
            pasos.Add(new PasoModulo10(
                Posicion: i + 1,
                Digito: digito,
                Peso: peso,
                Producto: producto,
                ValorReducido: valorReducido));
        }

        var residuo = suma % 10;
        var digitoEsperado = (10 - residuo) % 10;
        var digitoIngresado = digitos[10] - '0';
        var esValida = digitoIngresado == digitoEsperado;

        var codigoEstado = esValida ? "VALIDA" : "DIGITO_VERIFICADOR_INVALIDO";
        var mensaje = esValida
            ? $"La cédula {formateada} es VÁLIDA según el algoritmo del módulo 10."
            : $"La cédula {formateada} es INVÁLIDA. El dígito verificador ingresado es {digitoIngresado}, pero según el módulo 10 debería ser {digitoEsperado}.";

        return new ValidacionCedulaResponse(
            EsValida: esValida,
            CodigoEstado: codigoEstado,
            Mensaje: mensaje,
            CedulaIngresada: ingresada,
            CedulaNormalizada: digitos,
            CedulaFormateada: formateada,
            DigitoVerificadorIngresado: digitoIngresado,
            DigitoVerificadorEsperado: digitoEsperado,
            SumaPonderada: suma,
            ResiduoModulo10: residuo,
            PasosCalculo: pasos);
    }

    private static ValidacionCedulaResponse CrearError(
        string codigoEstado,
        string mensaje,
        string cedulaIngresada,
        string? cedulaNormalizada = null,
        string? cedulaFormateada = null)
    {
        return new ValidacionCedulaResponse(
            EsValida: false,
            CodigoEstado: codigoEstado,
            Mensaje: mensaje,
            CedulaIngresada: cedulaIngresada,
            CedulaNormalizada: cedulaNormalizada,
            CedulaFormateada: cedulaFormateada,
            DigitoVerificadorIngresado: null,
            DigitoVerificadorEsperado: null,
            SumaPonderada: null,
            ResiduoModulo10: null,
            PasosCalculo: Array.Empty<PasoModulo10>());
    }
}
