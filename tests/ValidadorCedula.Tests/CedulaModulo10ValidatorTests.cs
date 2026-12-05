using ValidadorCedula.Web.Services;

namespace ValidadorCedula.Tests;

public class CedulaModulo10ValidatorTests
{
    private readonly CedulaModulo10Validator _validator = new();

    [Theory]
    [InlineData("001-0000001-7", "00100000017", "001-0000001-7", 7)]
    [InlineData("00100000017", "00100000017", "001-0000001-7", 7)]
    [InlineData("402-2345678-7", "40223456787", "402-2345678-7", 7)]
    [InlineData("40223456787", "40223456787", "402-2345678-7", 7)]
    [InlineData("001-0000014-0", "00100000140", "001-0000014-0", 0)]
    [InlineData("00100000140", "00100000140", "001-0000014-0", 0)]
    [InlineData("  402-2345678-7  ", "40223456787", "402-2345678-7", 7)]
    public void Validar_CedulasValidas_RetornaValida(
        string entrada,
        string normalizadaEsperada,
        string formateadaEsperada,
        int digitoEsperado)
    {
        var resultado = _validator.Validar(entrada);

        Assert.True(resultado.EsValida);
        Assert.Equal("VALIDA", resultado.CodigoEstado);
        Assert.Equal(normalizadaEsperada, resultado.CedulaNormalizada);
        Assert.Equal(formateadaEsperada, resultado.CedulaFormateada);
        Assert.Equal(digitoEsperado, resultado.DigitoVerificadorIngresado);
        Assert.Equal(digitoEsperado, resultado.DigitoVerificadorEsperado);
        Assert.Contains("VÁLIDA", resultado.Mensaje);
        Assert.Equal(10, resultado.PasosCalculo.Count);
    }

    [Fact]
    public void Validar_DigitoVerificadorIncorrecto_RetornaInvalidaConDigitoEsperado()
    {
        var resultado = _validator.Validar("402-2345678-8");

        Assert.False(resultado.EsValida);
        Assert.Equal("DIGITO_VERIFICADOR_INVALIDO", resultado.CodigoEstado);
        Assert.Equal("402-2345678-8", resultado.CedulaFormateada);
        Assert.Equal(8, resultado.DigitoVerificadorIngresado);
        Assert.Equal(7, resultado.DigitoVerificadorEsperado);
        Assert.Equal(43, resultado.SumaPonderada);
        Assert.Equal(3, resultado.ResiduoModulo10);
        Assert.Contains("INVÁLIDA", resultado.Mensaje);
    }

    [Theory]
    [InlineData("000-0000000-0")]
    [InlineData("00000000000")]
    public void Validar_CedulaTodosCeros_RetornaInvalida(string entrada)
    {
        var resultado = _validator.Validar(entrada);

        Assert.False(resultado.EsValida);
        Assert.Equal("CEDULA_CEROS", resultado.CodigoEstado);
        Assert.Equal("00000000000", resultado.CedulaNormalizada);
        Assert.Equal("000-0000000-0", resultado.CedulaFormateada);
        Assert.Empty(resultado.PasosCalculo);
    }

    [Theory]
    [InlineData("12345")]
    [InlineData("001-0000001")]
    [InlineData("001-0000001-79")]
    public void Validar_LongitudIncorrecta_RetornaLongitudInvalida(string entrada)
    {
        var resultado = _validator.Validar(entrada);

        Assert.False(resultado.EsValida);
        Assert.Equal("LONGITUD_INVALIDA", resultado.CodigoEstado);
        Assert.Null(resultado.CedulaNormalizada);
        Assert.Empty(resultado.PasosCalculo);
    }

    [Theory]
    [InlineData("001-ABC0001-7")]
    [InlineData("402@2345678-7")]
    public void Validar_CaracteresNoPermitidos_RetornaCaracteresInvalidos(string entrada)
    {
        var resultado = _validator.Validar(entrada);

        Assert.False(resultado.EsValida);
        Assert.Equal("CARACTERES_INVALIDOS", resultado.CodigoEstado);
        Assert.Empty(resultado.PasosCalculo);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Validar_CedulaVaciaONula_RetornaCedulaVacia(string? entrada)
    {
        var resultado = _validator.Validar(entrada);

        Assert.False(resultado.EsValida);
        Assert.Equal("CEDULA_VACIA", resultado.CodigoEstado);
        Assert.Empty(resultado.PasosCalculo);
    }

    [Fact]
    public void Validar_DesglosePasosModulo10_CalculaReduccionCorrectamente()
    {
        var resultado = _validator.Validar("402-2345678-7");

        Assert.True(resultado.EsValida);
        Assert.Equal(43, resultado.SumaPonderada);
        Assert.Equal(3, resultado.ResiduoModulo10);
        Assert.Equal(7, resultado.DigitoVerificadorEsperado);
        Assert.Equal(10, resultado.PasosCalculo.Count);

        // Posición 8: dígito 6 * peso 2 = 12 -> 1 + 2 = 3
        var paso8 = resultado.PasosCalculo[7];
        Assert.Equal(8, paso8.Posicion);
        Assert.Equal(6, paso8.Digito);
        Assert.Equal(2, paso8.Peso);
        Assert.Equal(12, paso8.Producto);
        Assert.Equal(3, paso8.ValorReducido);

        // Posición 10: dígito 8 * peso 2 = 16 -> 1 + 6 = 7
        var paso10 = resultado.PasosCalculo[9];
        Assert.Equal(10, paso10.Posicion);
        Assert.Equal(8, paso10.Digito);
        Assert.Equal(2, paso10.Peso);
        Assert.Equal(16, paso10.Producto);
        Assert.Equal(7, paso10.ValorReducido);
    }
}
