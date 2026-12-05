# Validador de Cédula de Identidad y Electoral Dominicana — Algoritmo Módulo 10

Servicio Web REST y aplicación web interactiva desarrollada en **C# (.NET 10 / ASP.NET Core Minimal API)** para validar números de **Cédula de Identidad y Electoral de la República Dominicana** utilizando el algoritmo **Módulo 10** (variante Luhn).

## Cumplimiento de Requisitos

- [x] **1. Ingreso de cédula dominicana:** Interfaz web moderna con formato automático `XXX-XXXXXXX-X` (también acepta entrada sin guiones) y consumo directo por API REST (`GET` y `POST`).
- [x] **2. Validación mediante algoritmo Módulo 10:** Implementación completa en el backend (`CedulaModulo10Validator`) con desglose paso a paso del cálculo del dígito verificador.
- [x] **3. Mensaje claro de validez:** Muestra un indicador visual prominente y un mensaje descriptivo indicando si la cédula es **VÁLIDA** o **INVÁLIDA**, incluyendo el dígito verificador esperado frente al ingresado.
- [x] **4. Lenguaje de programación:** C# (.NET 10 / ASP.NET Core Minimal API) + HTML5, CSS3 y JavaScript moderno.
- [x] **5. Uso de Inteligencia Artificial:** Se utilizaron herramientas de IA como apoyo durante el desarrollo, estructuración, pruebas y documentación del proyecto.
- [x] **6 y 7. Código en GitHub:** Todo el código fuente, pruebas unitarias y documentación están publicados en este repositorio público de GitHub.

## ¿Cómo funciona el Algoritmo Módulo 10 en la Cédula Dominicana?

La cédula dominicana consta de **11 dígitos** (`XXX-XXXXXXX-X`), donde los primeros 10 dígitos representan la serie y secuencia, y el **dígito 11** es el **dígito verificador**.

1. Se toman los primeros 10 dígitos de izquierda a derecha.
2. Cada dígito se multiplica de forma alternada por los pesos **`1, 2, 1, 2, 1, 2, 1, 2, 1, 2`**.
3. Si el producto obtenido es mayor o igual a `10`, se suman sus dos cifras (por ejemplo, `12 → 1 + 2 = 3`, `16 → 1 + 6 = 7`).
4. Se suman todos los valores reducidos (`SumaPonderada`).
5. Se calcula el residuo módulo 10: `Residuo = SumaPonderada % 10`.
6. El dígito verificador esperado es `(10 - Residuo) % 10`.
7. La cédula es **válida** si el dígito 11 ingresado coincide con el dígito verificador esperado (y no corresponde a `000-0000000-0`).

### Ejemplo trabajado: `402-2345678-7`

| Posición | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dígito** | 4 | 0 | 2 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| **Peso** | × 1 | × 2 | × 1 | × 2 | × 1 | × 2 | × 1 | × 2 | × 1 | × 2 |
| **Producto** | 4 | 0 | 2 | 4 | 3 | 8 | 5 | 12 | 7 | 16 |
| **Valor reducido** | 4 | 0 | 2 | 4 | 3 | 8 | 5 | 3 | 7 | 7 |

- **Suma ponderada:** `4 + 0 + 2 + 4 + 3 + 8 + 5 + 3 + 7 + 7 = 43`
- **Residuo módulo 10:** `43 % 10 = 3`
- **Dígito verificador esperado:** `(10 - 3) % 10 = 7`
- **Resultado:** El dígito 11 ingresado es `7`, por lo tanto la cédula `402-2345678-7` es **VÁLIDA**.

## Stack Tecnológico

- **Backend / Servicio Web:** C#, ASP.NET Core Minimal API (`net10.0`)
- **Frontend:** HTML5 semántico, CSS3 responsivo y JavaScript (`fetch` API, sin dependencias externas)
- **Pruebas:** xUnit (`ValidadorCedula.Tests`)

## Estructura del Proyecto

```text
validador-cedula-dominicana/
├── .gitignore
├── README.md
├── ValidadorCedula.slnx
├── src/
│   └── ValidadorCedula.Web/
│       ├── ValidadorCedula.Web.csproj
│       ├── Program.cs
│       ├── Models/
│       │   └── ValidacionCedulaModels.cs
│       ├── Services/
│       │   └── CedulaModulo10Validator.cs
│       ├── Properties/
│       │   └── launchSettings.json
│       └── wwwroot/
│           ├── index.html
│           ├── styles.css
│           └── app.js
└── tests/
    └── ValidadorCedula.Tests/
        ├── ValidadorCedula.Tests.csproj
        └── CedulaModulo10ValidatorTests.cs
```

## Endpoints del Servicio Web (API REST)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica el estado activo del servicio web |
| `GET` | `/api/cedula/validar?cedula=402-2345678-7` | Valida la cédula enviada como parámetro de consulta |
| `GET` | `/api/cedula/validar/{cedula}` | Valida la cédula enviada en la ruta |
| `POST` | `/api/cedula/validar` | Valida la cédula enviada en formato JSON (`{"cedula": "..."}`) |

### Ejemplo de consumo con `curl`

```bash
curl -X POST http://localhost:5055/api/cedula/validar \
  -H "Content-Type: application/json" \
  -d "{\"cedula\":\"402-2345678-7\"}"
```

```json
{
  "esValida": true,
  "codigoEstado": "VALIDA",
  "mensaje": "La cédula 402-2345678-7 es VÁLIDA según el algoritmo del módulo 10.",
  "cedulaIngresada": "402-2345678-7",
  "cedulaNormalizada": "40223456787",
  "cedulaFormateada": "402-2345678-7",
  "digitoVerificadorIngresado": 7,
  "digitoVerificadorEsperado": 7,
  "sumaPonderada": 43,
  "residuoModulo10": 3,
  "pasosCalculo": [
    { "posicion": 1, "digito": 4, "peso": 1, "producto": 4, "valorReducido": 4 }
  ]
}
```

## Cómo Ejecutar el Proyecto Localmente

### Prerrequisitos
- [.NET SDK 10.0](https://dotnet.microsoft.com/download) o superior.

### Pasos
1. Clonar el repositorio:
   ```bash
   git clone https://github.com/XxNatsuENDxX/validador-cedula-dominicana.git
   cd validador-cedula-dominicana
   ```
2. Ejecutar el servicio web y la aplicación:
   ```bash
   dotnet run --project src/ValidadorCedula.Web
   ```
3. Abrir en el navegador:
   ```text
   http://localhost:5055
   ```
4. Ejecutar las pruebas unitarias:
   ```bash
   dotnet test
   ```

## Despliegue en Vercel

El repositorio incluye [vercel.json](vercel.json) y Serverless Functions de Node.js en `api/` (`api/health.js`, `api/cedula/validar.js` y `api/cedula/validar/[cedula].js`) que replican exactamente el mismo contrato REST y la lógica del algoritmo Módulo 10 del backend en C#. Esto permite desplegar el proyecto directamente en Vercel sirviendo la interfaz web desde `src/ValidadorCedula.Web/wwwroot` junto con los endpoints `/api/*`, mientras se conserva el proyecto ASP.NET Core para ejecución y pruebas locales con `.NET 10`.

## Uso de Inteligencia Artificial

Se utilizaron herramientas de inteligencia artificial como apoyo durante el desarrollo del proyecto para la estructuración del servicio web, diseño de la interfaz, generación de pruebas unitarias y redacción de la documentación técnica.

## Datos Académicos

- **Estudiante:** César Adrián Aybar Montes De Oca
- **Matrícula:** 100692670
- **Institución:** Escuela de Informática, Facultad de Ciencias, Universidad Autónoma de Santo Domingo (UASD)
- **Asignatura:** INF5170-01: Laboratorio de Lenguaje de Programación III
- **Docente:** Radhamés Silverio González, Mtra. Marlenis Concepción
- **Fecha:** Diciembre, 2026
- **GitHub:** [@XxNatsuENDxX](https://github.com/XxNatsuENDxX)
