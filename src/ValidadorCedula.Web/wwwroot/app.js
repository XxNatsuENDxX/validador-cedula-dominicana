(() => {
  const form = document.getElementById('cedula-form');
  const input = document.getElementById('cedula-input');
  const btnValidar = document.getElementById('btn-validar');
  const btnLimpiar = document.getElementById('btn-limpiar');
  const btnClearHistory = document.getElementById('btn-clear-history');

  const resultPanel = document.getElementById('result-panel');
  const resultBadge = document.getElementById('result-badge');
  const resultCode = document.getElementById('result-code');
  const resultMessage = document.getElementById('result-message');

  const metricsGrid = document.getElementById('metrics-grid');
  const metricFormatted = document.getElementById('metric-formatted');
  const metricEntered = document.getElementById('metric-entered');
  const metricExpected = document.getElementById('metric-expected');
  const metricSum = document.getElementById('metric-sum');
  const metricRemainder = document.getElementById('metric-remainder');

  const stepsCard = document.getElementById('steps-card');
  const stepsTbody = document.getElementById('steps-tbody');
  const formulaBox = document.getElementById('formula-box');

  const historyList = document.getElementById('history-list');
  const historyEmpty = document.getElementById('history-empty');
  const apiStatus = document.getElementById('api-status');

  const historyItems = [];

  function formatDominicanCedula(rawValue) {
    // Solo autoformatea cuando el texto contiene únicamente dígitos y guiones
    if (!/^[0-9-]*$/.test(rawValue)) {
      return rawValue;
    }

    const digits = rawValue.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 3) {
      return digits;
    }
    if (digits.length <= 10) {
      return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }
    return `${digits.slice(0, 3)}-${digits.slice(3, 10)}-${digits.slice(10)}`;
  }

  async function checkHealth() {
    try {
      const response = await fetch('/api/health');
      if (!response.ok) throw new Error('Estado no disponible');
      apiStatus.classList.remove('offline');
    } catch {
      apiStatus.classList.add('offline');
      const label = apiStatus.querySelector('span:last-child');
      if (label) label.textContent = 'Servicio Web desconectado';
    }
  }

  function renderSteps(data) {
    stepsTbody.replaceChildren();

    if (!Array.isArray(data.pasosCalculo) || data.pasosCalculo.length === 0) {
      stepsCard.classList.add('hidden');
      return;
    }

    for (const paso of data.pasosCalculo) {
      const tr = document.createElement('tr');

      const values = [
        String(paso.posicion),
        String(paso.digito),
        `× ${paso.peso}`,
        String(paso.producto),
        String(paso.valorReducido)
      ];

      for (const val of values) {
        const td = document.createElement('td');
        td.textContent = val;
        tr.appendChild(td);
      }

      stepsTbody.appendChild(tr);
    }

    formulaBox.textContent =
      `Suma ponderada = ${data.sumaPonderada} | ` +
      `Residuo (${data.sumaPonderada} mod 10) = ${data.residuoModulo10} | ` +
      `Dígito esperado = (10 - ${data.residuoModulo10}) mod 10 = ${data.digitoVerificadorEsperado} | ` +
      `Dígito ingresado = ${data.digitoVerificadorIngresado}`;

    stepsCard.classList.remove('hidden');
  }

  function renderHistory() {
    historyList.replaceChildren();

    if (historyItems.length === 0) {
      historyEmpty.classList.remove('hidden');
      return;
    }

    historyEmpty.classList.add('hidden');

    for (const item of historyItems) {
      const li = document.createElement('li');
      li.className = 'history-item';

      const left = document.createElement('div');
      left.className = 'history-left';

      const cedulaSpan = document.createElement('span');
      cedulaSpan.className = 'history-cedula';
      cedulaSpan.textContent = item.label;

      const timeSpan = document.createElement('span');
      timeSpan.className = 'history-time';
      timeSpan.textContent = item.time;

      left.appendChild(cedulaSpan);
      left.appendChild(timeSpan);

      const badge = document.createElement('span');
      badge.className = `history-badge ${item.esValida ? 'valid' : 'invalid'}`;
      badge.textContent = item.esValida ? 'Válida' : 'Inválida';

      li.appendChild(left);
      li.appendChild(badge);
      historyList.appendChild(li);
    }
  }

  function renderResult(data) {
    resultPanel.classList.remove('hidden', 'is-valid', 'is-invalid');
    resultPanel.classList.add(data.esValida ? 'is-valid' : 'is-invalid');

    resultBadge.textContent = data.esValida ? 'CÉDULA VÁLIDA' : 'CÉDULA INVÁLIDA';
    resultCode.textContent = data.codigoEstado || '';
    resultMessage.textContent = data.mensaje || '';

    if (data.digitoVerificadorEsperado !== null && data.digitoVerificadorEsperado !== undefined) {
      metricFormatted.textContent = data.cedulaFormateada || '-';
      metricEntered.textContent = String(data.digitoVerificadorIngresado);
      metricExpected.textContent = String(data.digitoVerificadorEsperado);
      metricSum.textContent = String(data.sumaPonderada);
      metricRemainder.textContent = String(data.residuoModulo10);
      metricsGrid.classList.remove('hidden');
    } else {
      metricsGrid.classList.add('hidden');
    }

    renderSteps(data);

    const displayLabel = data.cedulaFormateada || data.cedulaIngresada || '(vacío)';
    const nowText = new Date().toLocaleTimeString('es-DO', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    historyItems.unshift({
      label: displayLabel,
      esValida: Boolean(data.esValida),
      time: nowText
    });

    if (historyItems.length > 8) {
      historyItems.pop();
    }

    renderHistory();
  }

  async function validateCedula(rawCedula) {
    btnValidar.disabled = true;
    btnValidar.textContent = 'Validando...';

    try {
      const response = await fetch('/api/cedula/validar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ cedula: rawCedula })
      });

      const data = await response.json();
      if (!response.ok) {
        renderResult({
          esValida: false,
          codigoEstado: data.codigoEstado || 'ERROR_SERVICIO',
          mensaje: data.mensaje || 'No se pudo procesar la solicitud en el servicio web.',
          cedulaIngresada: rawCedula,
          pasosCalculo: []
        });
        return;
      }

      renderResult(data);
    } catch {
      renderResult({
        esValida: false,
        codigoEstado: 'ERROR_RED',
        mensaje: 'Error de conexión al comunicarse con el servicio web (/api/cedula/validar).',
        cedulaIngresada: rawCedula,
        pasosCalculo: []
      });
    } finally {
      btnValidar.disabled = false;
      btnValidar.textContent = 'Validar Cédula';
    }
  }

  input.addEventListener('input', () => {
    const formatted = formatDominicanCedula(input.value);
    if (formatted !== input.value) {
      input.value = formatted;
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    validateCedula(input.value);
  });

  btnLimpiar.addEventListener('click', () => {
    input.value = '';
    resultPanel.classList.add('hidden');
    stepsCard.classList.add('hidden');
    input.focus();
  });

  btnClearHistory.addEventListener('click', () => {
    historyItems.length = 0;
    renderHistory();
  });

  document.querySelectorAll('.sample-chip').forEach((button) => {
    button.addEventListener('click', () => {
      const sample = button.getAttribute('data-cedula') || '';
      input.value = sample;
      validateCedula(sample);
    });
  });

  document.querySelectorAll('.btn-copy').forEach((button) => {
    button.addEventListener('click', async () => {
      const text = button.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(text);
        const original = button.textContent;
        button.textContent = 'Copiado';
        setTimeout(() => {
          button.textContent = original;
        }, 1500);
      } catch {
        button.textContent = 'Error';
      }
    });
  });

  function syncApiExamplesOrigin() {
    const origin = window.location.origin;
    const ids = ['curl-post-code', 'curl-get-code'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el && el.textContent) {
        el.textContent = el.textContent.replace('http://localhost:5055', origin);
      }
    }

    const copyIds = ['curl-post-copy', 'curl-get-copy'];
    for (const id of copyIds) {
      const btn = document.getElementById(id);
      const raw = btn?.getAttribute('data-copy');
      if (btn && raw) {
        btn.setAttribute('data-copy', raw.replace('http://localhost:5055', origin));
      }
    }
  }

  syncApiExamplesOrigin();
  checkHealth();
})();
