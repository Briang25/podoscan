/* ══════════════════════════════════════════════════════════════════
   PodoScan FPI-6 — app.js
   Agente 2: Lógica Médica & Gráficos
   ══════════════════════════════════════════════════════════════════ */

'use strict';

/* ── Constantes ── */
const FPI_STORAGE_KEY = 'podoscan_session';
let fpiChartInstance  = null;

/* ════════════════════════════════════════════════════════════════════
   DIAGNÓSTICO FPI-6
   Rangos: ≤-5 Alt.Supinado | -4...-1 Supinado | 0...5 Neutro
           6...9 Pronado | ≥10 Alt.Pronado
   ════════════════════════════════════════════════════════════════════ */
function getFPIClassification(score) {
    if (score <= -5) {
        return {
            label:    'Altamente Supinado',
            severity: 'danger',
            color:    '#dc2626',
            bg:       '#fef2f2',
            border:   '#fecaca'
        };
    }
    if (score <= -1) {
        return {
            label:    'Supinado',
            severity: 'warning',
            color:    '#d97706',
            bg:       '#fffbeb',
            border:   '#fde68a'
        };
    }
    if (score <= 5) {
        return {
            label:    'Neutro',
            severity: 'success',
            color:    '#16a34a',
            bg:       '#f0fdf4',
            border:   '#bbf7d0'
        };
    }
    if (score <= 9) {
        return {
            label:    'Pronado',
            severity: 'warning',
            color:    '#d97706',
            bg:       '#fffbeb',
            border:   '#fde68a'
        };
    }
    return {
        label:    'Altamente Pronado',
        severity: 'danger',
        color:    '#dc2626',
        bg:       '#fef2f2',
        border:   '#fecaca'
    };
}

/* ════════════════════════════════════════════════════════════════════
   OBSERVACIONES CLÍNICAS POR CRITERIO
   ════════════════════════════════════════════════════════════════════ */
const CLINICAL_OBS = {
    1: {
        '-2': 'Cabeza astragalina palpable solo lateral',
        '-1': 'Cabeza astragalina más prominente lateral',
         '0': 'Cabeza astragalina igual en ambos lados',
         '1': 'Cabeza astragalina más prominente medial',
         '2': 'Cabeza astragalina palpable solo medial'
    },
    2: {
        '-2': 'Cóncavo inferior, convexo superior (supinación marcada)',
        '-1': 'Cóncavo inferior, plano superior (leve supinación)',
         '0': 'Curvaturas supra e infra-maleolares simétricas',
         '1': 'Convexo inferior, plano superior (leve pronación)',
         '2': 'Muy convexo inferior (pronación marcada)'
    },
    3: {
        '-2': 'Varo calcáneo > 5° (supinación marcada)',
        '-1': 'Varo calcáneo leve (< 5°)',
         '0': 'Calcáneo en posición vertical neutra',
         '1': 'Valgo calcáneo leve (< 5°)',
         '2': 'Valgo calcáneo > 5° (pronación marcada)'
    },
    4: {
        '-2': 'Zona astrágalo-escafoidea hundida (cóncava)',
        '-1': 'Zona astrágalo-escafoidea aplanada',
         '0': 'Zona astrágalo-escafoidea neutra',
         '1': 'Abombamiento leve de la zona',
         '2': 'Abombamiento claro de la zona astrágalo-escafoidea'
    },
    5: {
        '-2': 'Arco longitudinal muy alto (pes cavus)',
        '-1': 'Arco longitudinal alto',
         '0': 'Arco longitudinal de altura y curva normal',
         '1': 'Arco longitudinal bajo',
         '2': 'Arco longitudinal plano (pes planus)'
    },
    6: {
        '-2': 'Aducción clara del antepié (más dedos visibles medial)',
        '-1': 'Aducción leve del antepié',
         '0': 'Antepié en posición neutra, dedos simétricos',
         '1': 'Abducción leve del antepié',
         '2': 'Abducción clara — signo "demasiados dedos" visible'
    }
};

function getClinicalObs(criterion, score) {
    return CLINICAL_OBS[criterion]?.[String(score)] ?? '—';
}

/* ════════════════════════════════════════════════════════════════════
   INTERPRETACIÓN CLÍNICA
   ════════════════════════════════════════════════════════════════════ */
const INTERPRETATIONS = {
    'Altamente Supinado': {
        text: 'Postura altamente supinada (≤ −5). Se asocia con pie cavo, mayor rigidez articular, incremento de presión plantar lateral y riesgo elevado de esguinces de tobillo. Se recomienda evaluación biomecánica completa.',
        recs: [
            'Evaluación de presiones plantares (pedobarografía)',
            'Ortesis personalizada para pie cavo',
            'Ejercicios de movilidad articular y flexibilidad'
        ]
    },
    'Supinado': {
        text: 'Postura ligeramente supinada (−4 a −1). Puede asociarse con sobresolicitación de la banda iliotibial y mayor tensión en el compartimento lateral del pie. Monitorizar y valorar medidas preventivas.',
        recs: [
            'Seguimiento clínico periódico',
            'Análisis de la marcha y el calzado',
            'Fortalecimiento de la musculatura eversora'
        ]
    },
    'Neutro': {
        text: 'Postura dentro del rango neutro normal (0–5). La distribución de cargas y el alineamiento podal son adecuados. No se indican intervenciones correctivas de rutina.',
        recs: [
            'Revisión podológica anual preventiva',
            'Mantenimiento del calzado ergonómico adecuado'
        ]
    },
    'Pronado': {
        text: 'Postura pronada (6–9). Puede relacionarse con fascitis plantar, tendinopatía del tibial posterior, rodilla valga y dolor lumbar. Se recomienda valoración funcional y biomecánica.',
        recs: [
            'Ortesis plantar con soporte del arco medial',
            'Ejercicios de fortalecimiento de la musculatura intrínseca',
            'Evaluación de la cadena cinética posterior'
        ]
    },
    'Altamente Pronado': {
        text: 'Pronación severa (≥ 10). Alta probabilidad de pie plano estructural con riesgo aumentado de lesiones en la cadena cinética. Requiere intervención terapéutica activa y seguimiento especializado.',
        recs: [
            'Ortesis rígida o semirrígida personalizada',
            'Fisioterapia y programa de ejercicio terapéutico',
            'Valorar derivación a traumatología si existe dolor'
        ]
    }
};

/* ════════════════════════════════════════════════════════════════════
   FUNCIÓN PRINCIPAL — llamada desde el HTML
   ════════════════════════════════════════════════════════════════════ */
function calculateFPI(selections, criteriaLabels) {
    /* 1 ── Calcular total */
    let total = 0;
    for (let i = 1; i <= 6; i++) {
        const v = selections[String(i)];
        if (typeof v === 'number') total += v;
    }

    const cls = getFPIClassification(total);

    /* 2 ── Score principal */
    const scoreEl = document.getElementById('result-score');
    if (scoreEl) {
        scoreEl.textContent = total > 0 ? `+${total}` : String(total);
        scoreEl.style.color = cls.color;
    }

    /* 3 ── Badge clasificación */
    const classEl = document.getElementById('result-classification');
    if (classEl) {
        classEl.textContent        = cls.label;
        classEl.style.background   = cls.bg;
        classEl.style.color        = cls.color;
        classEl.style.border       = `2px solid ${cls.border}`;
    }

    /* 4 ── Icono resultado */
    const iconBg = document.getElementById('result-icon-bg');
    if (iconBg) {
        iconBg.style.background = cls.bg;
        iconBg.style.border     = `4px solid ${cls.border}`;
    }
    _updateResultIcon(cls);

    /* 5 ── Tabla de criterios */
    const tbody = document.getElementById('result-table');
    if (tbody) {
        let rows = '';
        criteriaLabels.forEach((label, idx) => {
            const crit  = idx + 1;
            const score = selections[String(crit)];
            const valid = typeof score === 'number';
            const obs   = valid ? getClinicalObs(crit, score) : '—';
            const sLabel = valid ? (score > 0 ? `+${score}` : String(score)) : '—';
            const sColor = !valid ? '#94a3b8'
                         : score > 0 ? '#d97706'
                         : score < 0 ? '#2563eb'
                         : '#16a34a';

            rows += `
            <tr class="hover:bg-gray-50 transition-colors">
                <td class="px-4 py-3 text-gray-700 font-medium">${crit}. ${sanitizeHTML(label)}</td>
                <td class="px-4 py-3 text-center">
                    <span class="inline-block font-bold text-base tabular-nums"
                          style="color:${sColor}">${sLabel}</span>
                </td>
                <td class="px-4 py-3 text-gray-500 text-xs leading-relaxed">${sanitizeHTML(obs)}</td>
            </tr>`;
        });

        /* Fila total */
        rows += `
        <tr style="border-top:2px solid #e2e8f0; background:#f8fafc;">
            <td class="px-4 py-3 font-bold text-gray-800 text-sm uppercase tracking-wide">Total FPI-6</td>
            <td class="px-4 py-3 text-center font-black text-2xl tabular-nums"
                style="color:${cls.color}">${total > 0 ? '+' + total : total}</td>
            <td class="px-4 py-3 font-semibold text-sm" style="color:${cls.color}">${cls.label}</td>
        </tr>`;

        tbody.innerHTML = rows;
    }

    /* 6 ── Interpretación clínica */
    const interp  = INTERPRETATIONS[cls.label] || { text: '—', recs: [] };
    const interpEl = document.getElementById('result-interpretation');
    if (interpEl) {
        interpEl.style.background   = cls.bg;
        interpEl.style.borderColor  = cls.border;
        interpEl.style.color        = '#374151';
        const recsHTML = interp.recs.length
            ? `<ul class="mt-3 space-y-1.5">
                ${interp.recs.map(r =>
                    `<li class="flex items-start gap-2 text-sm text-gray-600">
                        <span style="color:${cls.color};flex-shrink:0;margin-top:1px">▸</span>
                        <span>${sanitizeHTML(r)}</span>
                    </li>`
                ).join('')}
               </ul>`
            : '';

        interpEl.innerHTML = `
            <p class="font-semibold mb-2" style="color:${cls.color}">
                Interpretación Clínica · ${sanitizeHTML(cls.label)}
            </p>
            <p class="text-sm text-gray-600 leading-relaxed">${sanitizeHTML(interp.text)}</p>
            ${recsHTML}`;
    }

    /* 7 ── Gráfico */
    _renderRadarChart(selections, criteriaLabels, cls);

    /* 8 ── Persistir resultado */
    _persistSession(selections);

    /* 9 ── Guardar datos para exportación PDF */
    _storePdfData(selections, criteriaLabels);
}

/* ════════════════════════════════════════════════════════════════════
   ICONO DINÁMICO EN EL RESULTADO
   ════════════════════════════════════════════════════════════════════ */
function _updateResultIcon(cls) {
    const iconEl = document.getElementById('result-icon');
    if (!iconEl) return;

    const c = cls.color;
    if (cls.severity === 'success') {
        /* Checkmark verde */
        iconEl.innerHTML = `
            <circle cx="26" cy="26" r="22" fill="${c}" opacity="0.12"/>
            <path d="M14 26 L22 34 L38 18"
                  stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    } else if (cls.severity === 'warning') {
        /* Triángulo advertencia naranja */
        iconEl.innerHTML = `
            <circle cx="26" cy="26" r="22" fill="${c}" opacity="0.12"/>
            <path d="M26 14 L40 38 L12 38 Z"
                  stroke="${c}" stroke-width="3" stroke-linejoin="round" fill="${c}" fill-opacity="0.2"/>
            <line x1="26" y1="22" x2="26" y2="31" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
            <circle cx="26" cy="35" r="2" fill="${c}"/>`;
    } else {
        /* Exclamación rojo */
        iconEl.innerHTML = `
            <circle cx="26" cy="26" r="22" fill="${c}" opacity="0.12"/>
            <circle cx="26" cy="26" r="16" stroke="${c}" stroke-width="2.5" fill="none"/>
            <line x1="26" y1="19" x2="26" y2="28" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="26" cy="33" r="2.2" fill="${c}"/>`;
    }
}

/* ════════════════════════════════════════════════════════════════════
   GRÁFICO RADAR — Chart.js
   ════════════════════════════════════════════════════════════════════ */
function _renderRadarChart(selections, criteriaLabels, cls) {
    /* Mostrar sección */
    const section = document.getElementById('chart-section');
    if (section) section.style.display = 'block';

    /* Esperar a que Chart.js cargue (cargado con defer) */
    if (typeof Chart === 'undefined') {
        setTimeout(() => _renderRadarChart(selections, criteriaLabels, cls), 350);
        return;
    }

    const canvas = document.getElementById('fpi-chart');
    if (!canvas) return;

    /* Destruir instancia previa */
    if (fpiChartInstance) {
        fpiChartInstance.destroy();
        fpiChartInstance = null;
    }

    /* Datos: escala -2…+2 → desplazar a 0…4 para radar */
    const rawScores   = [1, 2, 3, 4, 5, 6].map(i => selections[String(i)] ?? 0);
    const shiftedData = rawScores.map(v => v + 2);          // -2→0  0→2  +2→4
    const neutralLine = [2, 2, 2, 2, 2, 2];                 // neutro = 0 desplazado

    /* Etiquetas cortas para el radar */
    const shortLabels = [
        'Palpación\nAstrágalo',
        'Curvatura\nMaleolar',
        'Calcáneo\nFrontal',
        'Astrágalo-\nEscafoidea',
        'Arco\nLongitudinal',
        'Abducción\nAntepié'
    ];

    const mainColor = cls.color;
    const bgColor   = mainColor + '2e';   /* ~18% alpha */

    fpiChartInstance = new Chart(canvas, {
        type: 'radar',
        data: {
            labels: shortLabels,
            datasets: [
                {
                    label: 'Postura del Pie',
                    data: shiftedData,
                    backgroundColor: bgColor,
                    borderColor: mainColor,
                    borderWidth: 2.5,
                    pointBackgroundColor: mainColor,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                },
                {
                    label: 'Referencia Neutra (0)',
                    data: neutralLine,
                    backgroundColor: 'rgba(22,163,74,0.07)',
                    borderColor: 'rgba(22,163,74,0.45)',
                    borderWidth: 1.5,
                    borderDash: [5, 4],
                    pointRadius: 0,
                    pointHoverRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { size: 12, family: "'Segoe UI', system-ui, sans-serif" },
                        padding: 18,
                        usePointStyle: true,
                        pointStyleWidth: 10
                    }
                },
                tooltip: {
                    callbacks: {
                        label(ctx) {
                            if (ctx.datasetIndex === 1) return ' Neutro (0)';
                            const raw = rawScores[ctx.dataIndex];
                            return ` Score: ${raw > 0 ? '+' + raw : raw}`;
                        }
                    }
                }
            },
            scales: {
                r: {
                    min: 0,
                    max: 4,
                    ticks: {
                        stepSize: 1,
                        callback: v => (['\u22122', '\u22121', '0', '+1', '+2'])[v] ?? '',
                        font: { size: 11 },
                        backdropColor: 'transparent',
                        color: '#64748b'
                    },
                    grid:        { color: 'rgba(0,0,0,0.07)' },
                    angleLines:  { color: 'rgba(0,0,0,0.1)'  },
                    pointLabels: {
                        font: { size: 10.5, weight: '600', family: "'Segoe UI', system-ui, sans-serif" },
                        color: '#475569'
                    }
                }
            }
        }
    });
}

/* ════════════════════════════════════════════════════════════════════
   AUTOGUARDADO — localStorage
   ════════════════════════════════════════════════════════════════════ */
function _persistSession(selections) {
    const data = _buildSessionData(selections);
    try {
        localStorage.setItem(FPI_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        /* quota exceeded o modo privado — ignorar */
    }
}

function _persistSelectionDelta(criterion, score) {
    try {
        const raw  = localStorage.getItem(FPI_STORAGE_KEY);
        const data = raw ? JSON.parse(raw) : { selections: {} };
        if (!data.selections) data.selections = {};
        data.selections[criterion] = score;
        _enrichPatientData(data);
        localStorage.setItem(FPI_STORAGE_KEY, JSON.stringify(data));
    } catch (e) { /* silencioso */ }
}

function _buildSessionData(selections) {
    const data = { selections: { ...selections } };
    _enrichPatientData(data);
    return data;
}

function _enrichPatientData(data) {
    data.patientName = sanitizeText(document.getElementById('patient-name')?.value ?? '');
    data.footSide    = document.getElementById('foot-side')?.value ?? 'derecho';
    data.evalDate    = document.getElementById('eval-date')?.value ?? '';
    data.savedAt     = Date.now();
}

/* ════════════════════════════════════════════════════════════════════
   RESTAURACIÓN DE SESIÓN
   ════════════════════════════════════════════════════════════════════ */
function _restoreSession() {
    let raw;
    try { raw = localStorage.getItem(FPI_STORAGE_KEY); } catch (e) { return; }
    if (!raw) return;

    let data;
    try { data = JSON.parse(raw); } catch (e) { return; }

    /* Datos del paciente */
    if (data.patientName) {
        const el = document.getElementById('patient-name');
        if (el) el.value = sanitizeText(data.patientName);
    }
    if (data.footSide) {
        const el = document.getElementById('foot-side');
        if (el) el.value = data.footSide;
    }
    if (data.evalDate) {
        const el = document.getElementById('eval-date');
        if (el) el.value = data.evalDate;
    }

    /* Selecciones de tarjetas */
    const saved = data.selections;
    if (!saved || !Object.keys(saved).length) return;

    /* Disparar clic en cada tarjeta guardada (activa la lógica del HTML) */
    [1, 2, 3, 4, 5, 6].forEach(crit => {
        const score = saved[String(crit)];
        if (score === undefined) return;
        const card = document.querySelector(
            `.card-option[data-criterion="${crit}"][data-score="${score}"]`
        );
        if (card && typeof window.selectCard === 'function') {
            window.selectCard(card);
        }
    });

    /* Avanzar el stepper hasta el último paso completado */
    const lastCompleted = Math.max(
        ...Object.keys(saved).map(Number).filter(n => n >= 1 && n <= 6)
    );
    if (lastCompleted > 1 && typeof nextStep === 'function') {
        for (let i = 1; i < lastCompleted; i++) nextStep();
    }
}

/* ════════════════════════════════════════════════════════════════════
   LIMPIAR SESIÓN COMPLETA (Agente 5 también usa esta función)
   ════════════════════════════════════════════════════════════════════ */
function clearSession() {
    if (!confirm(
        '¿Finalizar y limpiar la sesión?\n\n' +
        'Se borrarán todos los datos del paciente y las selecciones actuales.\n' +
        'Esta acción no se puede deshacer.'
    )) return;

    try { localStorage.removeItem(FPI_STORAGE_KEY); } catch (e) { /* silencioso */ }

    /* Reiniciar evaluación */
    if (typeof resetAssessment === 'function') resetAssessment();

    /* Limpiar campos del paciente */
    const nameEl = document.getElementById('patient-name');
    if (nameEl) nameEl.value = '';

    const footEl = document.getElementById('foot-side');
    if (footEl) footEl.value = 'derecho';

    const dateEl = document.getElementById('eval-date');
    if (dateEl) dateEl.valueAsDate = new Date();

    /* Ocultar gráfico si estaba visible */
    const chart = document.getElementById('chart-section');
    if (chart) chart.style.display = 'none';

    /* Destruir instancia del gráfico */
    if (fpiChartInstance) {
        fpiChartInstance.destroy();
        fpiChartInstance = null;
    }
}

/* ════════════════════════════════════════════════════════════════════
   SANITIZACIÓN XSS
   ════════════════════════════════════════════════════════════════════ */
function sanitizeText(str) {
    if (typeof str !== 'string') return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

function sanitizeHTML(str) {
    /* Para contenido que se insertará como innerHTML pero no debe tener tags peligrosos */
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/* ════════════════════════════════════════════════════════════════════
   ENVOLVER selectCard PARA AUTOGUARDADO INCREMENTAL
   (no borra el trabajo del Agente 1 — solo añade persistencia)
   ════════════════════════════════════════════════════════════════════ */
function _wrapSelectCard() {
    if (typeof window.selectCard !== 'function') return;
    const original = window.selectCard;
    window.selectCard = function (card) {
        original.call(this, card);
        const criterion = card?.dataset?.criterion;
        const score     = parseInt(card?.dataset?.score, 10);
        if (criterion !== undefined && !isNaN(score)) {
            _persistSelectionDelta(criterion, score);
        }
    };
}

/* ════════════════════════════════════════════════════════════════════
   EXPORTACIÓN PDF CLÍNICO
   Genera un documento formal, NO una captura de pantalla
   ════════════════════════════════════════════════════════════════════ */

/* Variables de estado para el PDF (pobladas en calculateFPI) */
let _pdfData = null;

function _storePdfData(selections, criteriaLabels) {
    const scores = {};
    let total = 0;
    for (let i = 1; i <= 6; i++) {
        const v = selections[String(i)];
        scores[i] = typeof v === 'number' ? v : null;
        if (typeof v === 'number') total += v;
    }
    const cls = getFPIClassification(total);
    const interp = INTERPRETATIONS[cls.label] || { text: '—', recs: [] };

    _pdfData = {
        patientName: sanitizeText(document.getElementById('patient-name')?.value ?? '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'"),
        footSide:    document.getElementById('foot-side')?.value ?? 'derecho',
        evalDate:    document.getElementById('eval-date')?.value ?? '',
        criteriaLabels,
        scores,
        total,
        cls,
        interp
    };
}

function exportarPDF() {
    if (!_pdfData) {
        alert('Por favor, realiza la evaluación antes de exportar el informe.');
        return;
    }
    const { patientName, footSide, evalDate, criteriaLabels, scores, total, cls, interp } = _pdfData;

    /* ── Datos base ── */
    const dateDisplay = evalDate
        ? new Date(evalDate + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })
        : new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

    const totalLabel = total > 0 ? `+${total}` : String(total);
    const footLabel  = footSide === 'izquierdo' ? 'Pie Izquierdo' : 'Pie Derecho';

    /* Colores sin variables CSS (jsPDF necesita valores literales) */
    const clsColor  = cls.color  === '#dc2626' ? '#b91c1c'
                    : cls.color  === '#d97706' ? '#b45309' : '#15803d';
    const clsBg     = cls.bg;
    const clsBorder = cls.border;

    /* ── Filas tabla criterios ── */
    const criteriaRows = criteriaLabels.map((label, idx) => {
        const crit   = idx + 1;
        const score  = scores[crit];
        const valid  = score !== null && score !== undefined;
        const sLabel = valid ? (score > 0 ? `+${score}` : String(score)) : '—';
        const obs    = valid ? getClinicalObs(crit, score) : '—';
        const sColor = !valid ? '#6b7280' : score > 0 ? '#b45309' : score < 0 ? '#1d4ed8' : '#15803d';
        const rowBg  = idx % 2 === 0 ? '#f5f7fa' : '#ffffff';
        return `
            <tr>
                <td style="background:${rowBg};padding:8px 11px;border-bottom:1px solid #e5e7eb;font-size:11px;color:#1f2937;font-weight:500;">${crit}. ${label}</td>
                <td style="background:${rowBg};padding:8px 11px;border-bottom:1px solid #e5e7eb;text-align:center;font-size:15px;font-weight:700;color:${sColor};">${sLabel}</td>
                <td style="background:${rowBg};padding:8px 11px;border-bottom:1px solid #e5e7eb;font-size:9.5px;color:#6b7280;line-height:1.5;">${obs}</td>
            </tr>`;
    }).join('');

    const totalRow = `
        <tr>
            <td style="background:#dbeafe;padding:10px 11px;font-size:11px;font-weight:700;color:#1e3a5f;text-transform:uppercase;letter-spacing:0.05em;">TOTAL FPI-6</td>
            <td style="background:#dbeafe;padding:10px 11px;text-align:center;font-size:19px;font-weight:900;color:${clsColor};">${totalLabel}</td>
            <td style="background:#dbeafe;padding:10px 11px;font-size:12px;font-weight:700;color:${clsColor};">${cls.label}</td>
        </tr>`;

    /* ── Recomendaciones ── */
    const recsHTML = interp.recs.length
        ? interp.recs.map(r =>
            `<tr><td style="padding:4px 0;font-size:10.5px;color:#374151;line-height:1.5;">
                <span style="color:${clsColor};font-weight:700;margin-right:6px;">&#9658;</span>${r}
            </td></tr>`
          ).join('')
        : '';

    /* ══════════════════════════════════════════════════════
       PLANTILLA DEL FOLIO CLÍNICO
       ─ 100% inline styles, sin clases externas
       ─ Ancho fijo 740px (A4 menos márgenes de 10mm c/lado)
       ─ Solo tablas y divs de bloque — sin flex ni grid
       ══════════════════════════════════════════════════════ */
    const folioHTML = `
<div style="width:700px;margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#111827;line-height:1.5;">

    <!-- ══ CABECERA ══ -->
    <table style="width:100%;border-collapse:collapse;background:#003d80;color:#ffffff;margin-bottom:0;">
        <tr>
            <td style="padding:22px 28px;vertical-align:middle;width:60px;">
                <svg width="46" height="46" viewBox="0 0 46 46" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="23" cy="23" r="23" fill="rgba(255,255,255,0.15)"/>
                    <ellipse cx="23" cy="28" rx="8" ry="11" fill="rgba(255,255,255,0.88)"/>
                    <circle cx="17" cy="15" r="2.4" fill="rgba(255,255,255,0.8)"/>
                    <circle cx="22" cy="13.5" r="2.1" fill="rgba(255,255,255,0.8)"/>
                    <circle cx="27" cy="14.5" r="1.9" fill="rgba(255,255,255,0.8)"/>
                    <circle cx="31" cy="17" r="1.6" fill="rgba(255,255,255,0.7)"/>
                </svg>
            </td>
            <td style="padding:22px 0;vertical-align:middle;">
                <div style="font-size:8.5px;letter-spacing:0.22em;text-transform:uppercase;opacity:0.75;margin-bottom:5px;">Informe Cl&iacute;nico Podol&oacute;gico</div>
                <div style="font-size:21px;font-weight:700;letter-spacing:0.01em;margin:0;">INFORME BIOMECAN&#769;ICO &mdash; FPI-6</div>
                <div style="font-size:9.5px;opacity:0.70;margin-top:4px;">Foot Posture Index &nbsp;&#183;&nbsp; Redmond et al. (2006). <em>Clin Biomech, 21(1)</em>, 89&ndash;98.</div>
            </td>
            <td style="padding:22px 28px;vertical-align:middle;text-align:right;white-space:nowrap;">
                <div style="font-size:9px;opacity:0.7;margin-bottom:3px;">Generado por</div>
                <div style="font-size:13px;font-weight:700;letter-spacing:0.03em;">PodoScan FPI-6</div>
            </td>
        </tr>
    </table>

    <!-- ══ DATOS DEL PACIENTE ══ -->
    <table style="width:100%;border-collapse:collapse;background:#f0f4f8;border-bottom:2px solid #d1d9e0;">
        <tr>
            <td style="padding:12px 28px;border-right:1px solid #d1d9e0;vertical-align:top;width:46%;">
                <div style="font-size:8px;color:#64748b;text-transform:uppercase;letter-spacing:0.1em;font-weight:700;margin-bottom:4px;">Paciente</div>
                <div style="font-size:16px;font-weight:700;color:#0f172a;">${patientName || '<em style="color:#9ca3af;font-weight:400;">No especificado</em>'}</div>
            </td>
            <td style="padding:12px 20px;border-right:1px solid #d1d9e0;vertical-align:top;width:27%;">
                <div style="font-size:8px;color:#64748b;text-transform:uppercase;letter-spacing:0.1em;font-weight:700;margin-bottom:4px;">Lateralidad</div>
                <div style="font-size:13px;font-weight:600;color:#1e3a5f;">${footLabel}</div>
            </td>
            <td style="padding:12px 20px;vertical-align:top;">
                <div style="font-size:8px;color:#64748b;text-transform:uppercase;letter-spacing:0.1em;font-weight:700;margin-bottom:4px;">Fecha de evaluaci&oacute;n</div>
                <div style="font-size:12px;font-weight:600;color:#1e3a5f;">${dateDisplay}</div>
            </td>
        </tr>
    </table>

    <!-- ══ SECCIÓN: EVALUACIÓN ══ -->
    <div style="padding:20px 28px 4px;page-break-inside:avoid;">
        <div style="font-size:9.5px;text-transform:uppercase;letter-spacing:0.13em;color:#003d80;font-weight:700;margin-bottom:10px;padding-left:9px;border-left:3px solid #003d80;">
            Evaluaci&oacute;n por Criterios
        </div>
        <table style="width:100%;border-collapse:collapse;border:1px solid #d1d9e0;">
            <thead>
                <tr style="background:#003d80;color:#ffffff;">
                    <th style="padding:8px 11px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;width:50%;">Criterio Evaluado</th>
                    <th style="padding:8px 11px;text-align:center;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;width:13%;">Punt.</th>
                    <th style="padding:8px 11px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;width:37%;">Observaci&oacute;n Cl&iacute;nica</th>
                </tr>
            </thead>
            <tbody>
                ${criteriaRows}
                ${totalRow}
            </tbody>
        </table>
    </div>

    <!-- ══ SECCIÓN: DIAGNÓSTICO ══ -->
    <div style="padding:16px 28px 4px;page-break-inside:avoid;">
        <div style="font-size:9.5px;text-transform:uppercase;letter-spacing:0.13em;color:#003d80;font-weight:700;margin-bottom:10px;padding-left:9px;border-left:3px solid #003d80;">
            Diagn&oacute;stico &amp; Recomendaciones Cl&iacute;nicas
        </div>
        <table style="width:100%;border-collapse:collapse;border:2px solid ${clsBorder};background:${clsBg};">
            <tr>
                <td style="padding:14px 18px;vertical-align:top;width:90px;text-align:center;border-right:1px solid ${clsBorder};">
                    <div style="font-size:26px;font-weight:900;color:${clsColor};line-height:1;">${totalLabel}</div>
                    <div style="font-size:8.5px;color:#64748b;text-transform:uppercase;letter-spacing:0.1em;margin-top:4px;font-weight:600;">FPI-6</div>
                </td>
                <td style="padding:14px 18px;vertical-align:top;">
                    <div style="font-size:8.5px;color:${clsColor};text-transform:uppercase;letter-spacing:0.12em;font-weight:700;margin-bottom:5px;">Clasificaci&oacute;n</div>
                    <div style="font-size:19px;font-weight:800;color:${clsColor};margin-bottom:10px;">${cls.label}</div>
                    <div style="font-size:10.5px;color:#374151;line-height:1.65;margin-bottom:${recsHTML ? '10px' : '0'};">${interp.text}</div>
                    ${recsHTML ? `<table style="width:100%;border-collapse:collapse;">${recsHTML}</table>` : ''}
                </td>
            </tr>
        </table>
    </div>

    <!-- ══ SECCIÓN: ESCALA DE REFERENCIA ══ -->
    <div style="padding:16px 28px 4px;page-break-inside:avoid;">
        <div style="font-size:9.5px;text-transform:uppercase;letter-spacing:0.13em;color:#003d80;font-weight:700;margin-bottom:8px;padding-left:9px;border-left:3px solid #003d80;">
            Escala de Referencia FPI-6
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:9px;text-align:center;">
            <tr>
                <td style="padding:6px 4px;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;font-weight:700;">&le;&minus;5<br/><span style="font-weight:400;">Alt. Supinado</span></td>
                <td style="padding:6px 4px;background:#fffbeb;color:#b45309;border:1px solid #fde68a;">&minus;4 a &minus;1<br/><span style="font-weight:400;">Supinado</span></td>
                <td style="padding:6px 4px;background:#f0fdf4;color:#15803d;border:1px solid #bbf7d0;font-weight:700;">0 a +5<br/><span style="font-weight:400;">Neutro</span></td>
                <td style="padding:6px 4px;background:#fffbeb;color:#b45309;border:1px solid #fde68a;">+6 a +9<br/><span style="font-weight:400;">Pronado</span></td>
                <td style="padding:6px 4px;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;font-weight:700;">&ge;+10<br/><span style="font-weight:400;">Alt. Pronado</span></td>
            </tr>
        </table>
    </div>

    <!-- ══ PIE DE PÁGINA ══ -->
    <table style="width:100%;border-collapse:collapse;background:#f0f4f8;border-top:1px solid #d1d9e0;margin-top:18px;">
        <tr>
            <td style="padding:10px 28px;font-size:8.5px;color:#94a3b8;vertical-align:middle;">
                <strong style="color:#64748b;">PodoScan FPI-6</strong> &nbsp;&#183;&nbsp; Herramienta de diagn&oacute;stico podol&oacute;gico profesional<br/>
                Uso exclusivo para profesionales sanitarios. Procesamiento 100% local &mdash; sin env&iacute;o de datos a servidores externos.
            </td>
            <td style="padding:10px 28px;font-size:8.5px;color:#64748b;text-align:right;white-space:nowrap;vertical-align:middle;font-weight:600;">
                Privacidad Garantizada<br/><span style="color:#94a3b8;font-weight:400;">podoscan.app</span>
            </td>
        </tr>
    </table>

</div>`;

    /* ══════════════════════════════════════════════════════════════
       GENERACIÓN SIN html2canvas
       Empaquetamos folioHTML en un documento HTML completo con CSS de
       impresión. Lo abrimos en nueva pestaña como Blob URL.
       El navegador renderiza su propio HTML → sin blancos, sin cortes,
       calidad nativa perfecta.
       El usuario pulsa "Guardar como PDF" → diálogo de impresión A4.
    ══════════════════════════════════════════════════════════════ */
    const printDoc = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>PodoScan FPI-6 \u2014 ${patientName || 'Informe'}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #dde3ec;
      font-family: Arial, Helvetica, sans-serif;
      padding: 56px 16px 32px;
    }
    .folio { width: 700px; margin: 0 auto; box-shadow: 0 4px 28px rgba(0,0,0,.2); }
    /* ── Barra superior ── */
    .toolbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 999;
      background: #003d80; color: #fff;
      padding: 9px 20px;
      display: flex; align-items: center; gap: 10px;
    }
    .toolbar-title { flex: 1; font-size: 13px; font-weight: 600; }
    .btn-save {
      background: #fff; color: #003d80; border: none;
      padding: 7px 18px; border-radius: 5px;
      font-weight: 700; font-size: 13px; cursor: pointer;
    }
    .btn-save:hover { background: #e8f0fe; }
    .btn-close {
      background: rgba(255,255,255,.15); color: #fff;
      border: 1px solid rgba(255,255,255,.35);
      padding: 7px 14px; border-radius: 5px;
      font-size: 13px; cursor: pointer;
    }
    /* ── Estilos de impresión ── */
    @media print {
      .toolbar { display: none; }
      body { background: #fff; padding: 0; }
      .folio { width: 100%; box-shadow: none; }
      @page { size: A4; margin: 10mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span class="toolbar-title">PodoScan FPI-6 \u2014 Informe Cl\u00ednico Podol\u00f3gico</span>
    <button class="btn-save" onclick="window.print()">\u2B07\uFE0F&nbsp;Guardar como PDF</button>
    <button class="btn-close" onclick="window.close()">\u2715&nbsp;Cerrar</button>
  </div>
  <div class="folio">${folioHTML}</div>
</body>
</html>`;

    try {
        const blob = new Blob([printDoc], { type: 'text/html;charset=utf-8' });
        const url  = URL.createObjectURL(blob);

        const win = window.open(url, '_blank');
        if (!win || win.closed) {
            /* Popup bloqueado → descarga directa del HTML */
            const a = document.createElement('a');
            a.href     = url;
            a.download = `PodoScan_FPI6_${(patientName || 'paciente').replace(/\s+/g, '_')}_${evalDate || new Date().toISOString().slice(0,10)}.html`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    } catch (err) {
        console.error('[PodoScan PDF]', err);
        alert('Error al generar el informe.');
    }
}

/* ════════════════════════════════════════════════════════════════════
   INICIALIZACIÓN
   ════════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {

    /* 1 — Envolver selectCard para autoguardado */
    _wrapSelectCard();

    /* 2 — Persistir datos del paciente en tiempo real */
    ['patient-name', 'foot-side', 'eval-date'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input',  _savePatientOnly);
        el.addEventListener('change', _savePatientOnly);
    });

    /* 3 — Botón "Finalizar y Limpiar Sesión" */
    const btnClear = document.getElementById('btn-clear-session');
    if (btnClear) btnClear.addEventListener('click', clearSession);

    /* 4 — Botón "Descargar Informe PDF" */
    const btnPdf = document.getElementById('btn-pdf');
    if (btnPdf) btnPdf.addEventListener('click', exportarPDF);

    /* 5 — Restaurar sesión guardada */
    _restoreSession();
});

function _savePatientOnly() {
    try {
        const raw  = localStorage.getItem(FPI_STORAGE_KEY);
        const data = raw ? JSON.parse(raw) : { selections: {} };
        _enrichPatientData(data);
        localStorage.setItem(FPI_STORAGE_KEY, JSON.stringify(data));
    } catch (e) { /* silencioso */ }
}
