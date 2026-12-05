namespace ValidadorCedula.Web.Models;

/// <summary>
/// Cuerpo de solicitud JSON para validar una cédula dominicana.
/// </summary>
public sealed record ValidarCedulaRequest(string? Cedula);

/// <summary>
/// Representa el cálculo individual de un dígito dentro del algoritmo Módulo 10.
/// </summary>
public sealed record PasoModulo10(
    int Posicion,
    int Digito,
    int Peso,
    int Producto,
    int ValorReducido);

/// <summary>
/// Resultado completo de la validación de una cédula de identidad y electoral dominicana.
/// </summary>
public sealed record ValidacionCedulaResponse(
    bool EsValida,
    string CodigoEstado,
    string Mensaje,
    string CedulaIngresada,
    string? CedulaNormalizada,
    string? CedulaFormateada,
    int? DigitoVerificadorIngresado,
    int? DigitoVerificadorEsperado,
    int? SumaPonderada,
    int? ResiduoModulo10,
    IReadOnlyList<PasoModulo10> PasosCalculo);
