
/* Evolua — aplicativo local.
   Os dados não saem do dispositivo. */

'use strict';

// ==================================================
// 01. CONFIGURAÇÃO E CONSTANTES
// ==================================================

const $ = id => document.getElementById(id);

const KEY = 'evolua.data.v1';

const MEALS = [
    {
        id: 'breakfast',
        name: 'Café da manhã',
        icon: '☕',
        calc: true
    },
    {
        id: 'lunch',
        name: 'Almoço',
        icon: '🍽',
        calc: true
    },
    {
        id: 'snack',
        name: 'Café da tarde',
        icon: '☕',
        calc: true
    },
    {
        id: 'dinner',
        name: 'Jantar',
        icon: '☾',
        calc: true
    }
];


// Banco de alimentos
// Valores nutricionais aproximados por 100 gramas.

const BASE_FOODS = [
    ['Arroz branco cozido', 128, 2.5],
    ['Arroz integral cozido', 124, 2.6],
    ['Feijão carioca cozido', 76, 4.8],
    ['Feijão preto cozido', 77, 4.5],
    ['Peito de frango sem pele grelhado', 159, 32],
    ['Peito de frango sem pele cozido', 163, 31.5],
    ['Patinho bovino sem gordura grelhado', 219, 35.9],
    ['Alcatra bovina sem gordura grelhada', 239, 31.9],
    ['Carne moída bovina cozida (estimativa)', 212, 26],
    ['Lombo suíno assado', 210, 35.7],
    ['Tilápia grelhada (estimativa)', 128, 26],
    ['Salmão grelhado', 243, 26.1],
    ['Ovo de galinha cozido', 146, 13.3],
    ['Alface crespa crua', 11, 1.3],
    ['Tomate cru', 15, 1.1],
    ['Cenoura cozida', 30, 0.8],
    ['Brócolis cozido', 25, 2.1],
    ['Batata inglesa cozida', 52, 1.2],
    ['Batata-doce cozida', 77, 0.6],
    ['Mandioca cozida', 125, 0.6],
    ['Abobrinha cozida', 15, 1.1],
    ['Macarrão cozido sem molho (estimativa)', 158, 5.8],
    ['Pão francês', 300, 8],
    ['Banana prata crua', 98, 1.3],
    ['Maçã Fuji com casca', 56, 0.3],
    ['Mamão formosa cru', 45, 0.8],
    ['Leite integral', 61, 3.2],
    ['Azeite de oliva', 884, 0],
    ['Manteiga com sal', 726, 0.4],
    ['Farinha de mandioca torrada', 365, 1.2],
    ['Queijo muçarela', 330, 22.6]

].map(([name, kcal, protein], i) => ({
    id: 'base-' + i,
    name,
    kcal,
    protein
}));


const FOODS = [...BASE_FOODS, ...EXTRA_FOODS];

// ==================================================
// 02. ESTRUTURA DOS DADOS E FUNÇÕES AUXILIARES
// ==================================================

// Estrutura inicial do armazenamento.

const fresh = () => ({
    version: 1,
    days: {},
    foods: [],
    settings: {
        waterGoal: 0,
        name: ''
    }
});


// Manipulação de datas.

const dateKey = d => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const parseDate = s => {
    const [y, m, d] = s.split('-').map(Number);

    return new Date(y, m - 1, d, 12);
};

const today = () => dateKey(new Date());

const addDays = (s, n) => {
    const d = parseDate(s);

    d.setDate(d.getDate() + n);

    return dateKey(d);
};

const monday = s => {
    return addDays(s, -((parseDate(s).getDay() + 6) % 7));
};

const nextThursday = s => {
    return addDays(s, (4 - parseDate(s).getDay() + 7) % 7);
};


// Validação de datas.

const validDate = s => {
    return (
        typeof s === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(s) &&
        dateKey(parseDate(s)) === s
    );
};


// Formatação de datas.

const fmtDate = s => {
    return parseDate(s).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

const shortDate = s => fmtDate(s).slice(0, 5);

const longDate = s => {
    return parseDate(s).toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });
};


// Formatação de números.

const num = (n, d = 0) => {
    return Number(n).toLocaleString('pt-BR', {
        minimumFractionDigits: d,
        maximumFractionDigits: d
    });
};

const signed = (n, d = 1) => {
    return `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(n), d)}`;
};


// Proteção de textos inseridos no HTML.

const esc = s => {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
};


// Validação de números.

const isNumber = (n, min = 0, max = 1e7) => {
    return (
        typeof n === 'number' &&
        Number.isFinite(n) &&
        n >= min &&
        n <= max
    );
};


const normalizeName = value => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
const validName = value => typeof value === 'string' && value.length <= 60 && normalizeName(value).length > 0;
const profileName = () => normalizeName(state.settings.name);

// ==================================================
// 03. VALIDAÇÃO DE BACKUPS
// ==================================================

function validBackup(x) {

    // Valida a estrutura principal.

    if (
        !x ||
        x.version !== 1 ||
        !x.days ||
        typeof x.days !== 'object' ||
        Array.isArray(x.days) ||
        !Array.isArray(x.foods) ||
        !x.settings ||
        !isNumber(x.settings.waterGoal, 0, 20000) ||
        (x.settings.name !== undefined && x.settings.name !== '' && !validName(x.settings.name))
    ) {
        return false;
    }


    // Valida os alimentos personalizados.

    if (
        !x.foods.every(f =>
            f &&
            typeof f.id === 'string' &&
            typeof f.name === 'string' &&
            f.name.trim() &&
            isNumber(f.kcal, 0, 1000) &&
            isNumber(f.protein, 0, 100)
        )
    ) {
        return false;
    }


    // Valida os registros diários.

    return Object.entries(x.days).every(([date, d]) =>

        validDate(date) &&
        d &&
        typeof d === 'object' &&
        !Array.isArray(d) &&

        isNumber(d.water ?? 0, 0, 100000) &&

        (
            !('weight' in d) ||
            isNumber(d.weight, 1, 1000)
        ) &&

        (
            !d.treatment ||
            (
                typeof d.treatment.time === 'string' &&
                typeof d.treatment.dose === 'string' &&
                typeof d.treatment.notes === 'string'
            )
        ) &&

        d.meals &&
        typeof d.meals === 'object' &&

        Object.entries(d.meals).every(([id, m]) =>

            MEALS.some(x => x.id === id) &&
            m &&
            ['done', 'skipped'].includes(m.status) &&
            typeof m.note === 'string' &&
            Array.isArray(m.items) &&

            m.items.every(i =>

                i &&
                typeof i.name === 'string' &&
                typeof i.foodId === 'string' &&
                isNumber(i.grams, 0.01, 100000) &&
                isNumber(i.kcal, 0, 1000) &&
                isNumber(i.protein, 0, 100)

            )
        )
    );
}


// ==================================================
// 04. LOCALSTORAGE E PERSISTÊNCIA
// ==================================================

let state = fresh();

let storageBlocked = false;


// Carrega os dados armazenados no dispositivo.

try {

    const raw = localStorage.getItem(KEY);

    if (raw) {

        const parsed = JSON.parse(raw);

        if (!validBackup(parsed)) {
            throw Error('Dados inválidos');
        }

        state = parsed;
    }

} catch (e) {

    storageBlocked = true;

    showStorageWarning(
        'Não foi possível ler os dados locais. Exporte ou restaure um backup antes de fazer alterações.'
    );
}


// Exibe avisos de armazenamento.

function showStorageWarning(msg) {

    $('storage-warning').textContent = msg;

    $('storage-warning').hidden = false;
}


// Salva os dados no LocalStorage.

function persist(next, allow = false) {

    if (storageBlocked && !allow) {

        showStorageWarning(
            'Armazenamento bloqueado. Restaure um backup para continuar sem sobrescrever dados antigos.'
        );

        return false;
    }

    try {

        localStorage.setItem(KEY, JSON.stringify(next));

        state = next;

        storageBlocked = false;

        $('storage-warning').hidden = true;

        return true;

    } catch (e) {

        showStorageWarning(
            'Não foi possível salvar no dispositivo. Verifique o espaço e as permissões de armazenamento.'
        );

        return false;
    }
}


// Cria uma cópia dos dados atuais.

const clone = () => JSON.parse(JSON.stringify(state));


// Recupera os registros de determinado dia.

function getDay(date) {

    return state.days[date] || {
        meals: {},
        water: 0
    };
}


// Atualiza um registro diário.

function updateDay(date, fn) {

    const next = clone();

    const d = next.days[date] ??= {
        meals: {},
        water: 0
    };

    fn(d);


    // Remove dias completamente vazios.

    if (
        !Object.keys(d.meals).length &&
        !d.water &&
        !d.weight &&
        !d.treatment
    ) {
        delete next.days[date];
    }

    if (!persist(next)) {
        return false;
    }

    render();

    return true;
}


// ==================================================
// 05. ESTADO DA INTERFACE E CÁLCULOS
// ==================================================

let selected = today();

let activeTab = 'home';

let toastTimer;

let modalHandler = null;


// Mensagens temporárias.

function toast(msg) {

    $('toast').textContent = msg;

    $('toast').classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        $('toast').classList.remove('show');

    }, 2400);
}


// Recupera todas as pesagens.

function weights() {

    return Object.keys(state.days)

        .sort()

        .filter(d =>
            isNumber(state.days[d].weight, 1, 1000)
        )

        .map(date => ({
            date,
            weight: state.days[date].weight
        }));
}


// Calcula calorias e proteínas dos alimentos.

function sumItems(items = []) {

    return items.reduce((a, i) => ({

        kcal: a.kcal + i.kcal * i.grams / 100,

        protein: a.protein + i.protein * i.grams / 100

    }), {
        kcal: 0,
        protein: 0
    });
}


// Calcula os totais de todas as refeições com alimentos registrados.

function totalsFor(d) {

    return MEALS.map(m => m.id).reduce((a, id) => {

        const m = d.meals[id];

        if (m?.status === 'done' && m.items.length) {

            const t = sumItems(m.items);

            a.kcal += t.kcal;

            a.protein += t.protein;

            a.count++;
        }

        return a;

    }, {
        kcal: 0,
        protein: 0,
        count: 0
    });
}


// ==================================================
// 06. NAVEGAÇÃO ENTRE DATAS E TELAS
// ==================================================

function selectDay(s) {

    if (!validDate(s)) {
        return;
    }

    selected = s;

    render();
}


// Alterna entre as páginas do aplicativo.

function switchTab(tab) {

    const tabs = [
        'home',
        'history',
        'evolution',
        'settings'
    ];

    if (!tabs.includes(tab)) {
        return;
    }

    activeTab = tab;


    // Exibe somente a página selecionada.

    document.querySelectorAll('.page').forEach(p => {

        p.hidden = p.id !== tab;
    });


    // Atualiza o menu inferior.

    document.querySelectorAll('.bottom-nav button').forEach(b => {

        b.classList.toggle(
            'active',
            b.dataset.tab === tab
        );

        if (b.dataset.tab === tab) {

            b.setAttribute('aria-current', 'page');

        } else {

            b.removeAttribute('aria-current');
        }
    });

    render();

    window.scrollTo(0, 0);
}


// ==================================================
// 07. DASHBOARD E CALENDÁRIO
// ==================================================

function renderHome() {
    $('hero-greeting').textContent = profileName() ? `Olá, ${profileName()}!` : 'Seu diário pessoal';

    const d = getDay(selected);

    const ws = weights();

    const last = ws.filter(w => w.date <= today()).at(-1);

    const first = monday(selected);


    // Atualiza o mês e o dia selecionado.

    $('month-label').textContent = parseDate(selected)

        .toLocaleDateString('pt-BR', {
            month: 'long',
            year: 'numeric'
        })

        .replace(/^./, s => s.toUpperCase());

    $('date-picker').value = selected;

    $('selected-label').textContent =
        selected === today()
            ? 'Hoje'
            : shortDate(selected);


    // Gera os dias do calendário semanal.

    $('week').innerHTML = Array.from(
        { length: 7 },
        (_, i) => {

            const key = addDays(first, i);

            const day = getDay(key);

            const weekDays = [
                'seg',
                'ter',
                'qua',
                'qui',
                'sex',
                'sáb',
                'dom'
            ];

            return `
                <button
                    class="day ${key === selected ? 'selected' : ''} ${key === today() ? 'today' : ''}"
                    data-date="${key}"
                    aria-label="${esc(longDate(key))}"
                    aria-pressed="${key === selected}">

                    <small>${weekDays[i]}</small>

                    <strong>
                        ${parseDate(key).getDate()}
                    </strong>

                    <span class="dots">
                        ${Object.keys(day.meals).length || day.water
                            ? '<i class="dot"></i>'
                            : ''}

                        ${day.weight
                            ? '<i class="dot weight"></i>'
                            : ''}

                        ${parseDate(key).getDay() === 4 || day.treatment
                            ? '<i class="dot med"></i>'
                            : ''}
                    </span>

                </button>
            `;

        }
    ).join('');


    // Informações do último peso.

    $('current-weight').textContent =
        last ? `${num(last.weight, 1)} kg` : '—';

    $('weight-date').textContent =
        last ? `Em ${fmtDate(last.date)}` : 'Sem registros';

    $('add-weight').textContent =
        d.weight
            ? 'Editar peso do dia'
            : 'Registrar peso +';


    // Calorias do dia.

    const t = totalsFor(d);

    $('day-calories').textContent =
        t.count ? `${num(t.kcal)} kcal` : '—';
    $('day-protein').textContent = t.count ? `${num(t.protein,1)} g de proteína · ${t.count}/4 refeições calculadas` : 'Sem refeições calculadas';


    // Lembrete de pesagem a cada três dias.

    const due = last
        ? addDays(last.date, 3)
        : today();

    $('weight-reminder').hidden = false;

    $('weight-reminder').textContent = last
        ? (
            due <= today()
                ? `Pesagem pendente desde ${fmtDate(due)}. Registre quando puder.`
                : `Próxima pesagem: ${longDate(due)}.`
        )
        : 'Registre sua primeira pesagem para iniciar o intervalo de três dias.';


    // Contador de refeições.

    $('meal-count').textContent =
        `${Object.keys(d.meals).length}/4 registradas`;


    // Gera os cartões das refeições.

    $('meal-list').innerHTML = MEALS.map(m => {

        const r = d.meals[m.id];

        let detail = 'Toque para registrar';

        if (r?.status === 'skipped') {

            detail = 'Não realizada';

        } else if (r?.status === 'done') {

            detail = r.items.length
                ? `${num(sumItems(r.items).kcal)} kcal · ${r.items.length} alimento(s)`
                : r.note;
        }

        return `
            <button
                class="meal ${r?.status || ''}"
                data-meal="${m.id}">

                <span class="meal-icon">
                    ${m.icon}
                </span>

                <span class="meal-info">

                    <strong>${m.name}</strong>

                    <small>${esc(detail)}</small>

                </span>

                <span class="meal-status">
                    ${r?.status === 'done'
                        ? '✓'
                        : r?.status === 'skipped'
                            ? '–'
                            : '+'}
                </span>

            </button>
        `;

    }).join('');


    // Controle de hidratação.

    $('water-total').textContent = num(d.water || 0);

    const goal = state.settings.waterGoal;

    $('water-progress').hidden = !goal;

    $('water-bar').style.width =
        `${goal ? Math.min(100, d.water / goal * 100) : 0}%`;

    $('water-caption').textContent = goal
        ? `Meta pessoal: ${num(goal)} ml`
        : 'Registre a água consumida neste dia.';


    // Acompanhamento do Mounjaro.

    const th = nextThursday(today());

    const up = th === today() && getDay(th).treatment
        ? addDays(th, 7)
        : th;

    $('treatment-next').textContent =
        `Aplicação programada: ${longDate(up)}`;

    $('treatment-status').textContent = d.treatment
        ? `Aplicação registrada às ${d.treatment.time || '—'}${d.treatment.dose ? ' · ' + d.treatment.dose : ''}`
        : parseDate(selected).getDay() === 4
            ? 'Quinta-feira · sem confirmação de aplicação'
            : 'Nenhuma aplicação registrada neste dia.';

    $('treatment-button').textContent = d.treatment
        ? 'Editar aplicação do dia'
        : 'Registrar aplicação neste dia';


    // Bloqueia registros em datas futuras.

    const future = selected > today();

    [
        'add-weight',
        'treatment-button',
        'water-custom',
        'water-edit'

    ].forEach(id => {

        $(id).disabled = future;
    });

    document

        .querySelectorAll('[data-water],[data-meal]')

        .forEach(b => {

            b.disabled = future;
        });
}


// ==================================================
// 08. HISTÓRICO
// ==================================================

function renderHistory() {

    const keys = Object.keys(state.days)
        .sort()
        .reverse();

    $('history-list').innerHTML = keys.length

        ? keys.map(k => {

            const d = getDay(k);

            const t = totalsFor(d);

            return `
                <button
                    class="list-row"
                    data-history="${k}">

                    <div>

                        <strong>
                            ${esc(longDate(k))} · ${fmtDate(k)}
                        </strong>

                        <small>

                            ${Object.keys(d.meals).length} refeições

                            · ${num(d.water || 0)} ml

                            ${t.count
                                ? ' · ' + num(t.kcal) + ' kcal registradas'
                                : ''}

                            ${d.weight
                                ? ' · ' + num(d.weight, 1) + ' kg'
                                : ''}

                            ${d.treatment
                                ? ' · aplicação registrada'
                                : ''}

                        </small>

                    </div>

                    <span>›</span>

                </button>
            `;

        }).join('')

        : '<div class="empty">Seus registros aparecerão aqui.</div>';
}


// ==================================================
// 09. EVOLUÇÃO E RELATÓRIO SEMANAL
// ==================================================

function renderEvolution() {

    const w = weights();

    const first = w[0];

    const last = w.at(-1);


    // Indicadores gerais de peso.

    $('initial-weight').textContent = first
        ? `${num(first.weight, 1)} kg`
        : '—';

    $('latest-weight').textContent = last
        ? `${num(last.weight, 1)} kg`
        : '—';

    $('weight-change').textContent = w.length > 1
        ? `${signed(last.weight - first.weight)} kg`
        : '—';

    $('weight-pct').textContent = w.length > 1
        ? `${signed((last.weight - first.weight) / first.weight * 100, 2)}%`
        : '—';


    // Filtra o período do gráfico.

    const p = $('chart-period').value;

    const visible = p === 'all'
        ? w
        : w.filter(x =>
            x.date >= addDays(today(), 1 - Number(p))
        );

    renderChart(visible);


    // Agrupa pesagens por semana.

    const grouped = {};

    w.forEach(x => {

        grouped[monday(x.date)] = x;
    });

    const weeks = Object.keys(grouped)
        .sort()
        .reverse();


    // Gera o relatório semanal.

    $('weekly-list').innerHTML = weeks.length

        ? weeks.map(k => {

            const cur = grouped[k];

            const prev = grouped[addDays(k, -7)];

            const change = prev
                ? cur.weight - prev.weight
                : null;

            return `
                <div class="list-row">

                    <div>

                        <strong>
                            ${shortDate(k)} –
                            ${shortDate(addDays(k, 6))}/${k.slice(0, 4)}
                        </strong>

                        <small>

                            ${num(cur.weight, 1)} kg

                            em ${shortDate(cur.date)}

                            ${k === monday(today())
                                ? ' · semana em andamento'
                                : ''}

                        </small>

                    </div>

                    <div style="text-align:right">

                        <strong>
                            ${prev ? signed(change) + ' kg' : '—'}
                        </strong>

                        <small>
                            ${prev
                                ? signed(change / prev.weight * 100, 2) + '%'
                                : 'Sem comparação anterior'}
                        </small>

                    </div>

                </div>
            `;

        }).join('')

        : '<div class="empty">Registre pesagens para acompanhar as semanas.</div>';


    // Histórico de pesagens individuais.

    $('weight-history').innerHTML = w.length

        ? [...w].reverse().map(x => `

            <button
                class="list-row"
                data-weight-date="${x.date}">

                <div>

                    <strong>
                        ${num(x.weight, 1)} kg
                    </strong>

                    <small>${fmtDate(x.date)}</small>

                </div>

                <span>Editar ›</span>

            </button>

        `).join('')

        : '<div class="empty">Nenhuma pesagem registrada.</div>';
}


// ==================================================
// 10. GRÁFICO DE PESO
// ==================================================

function renderChart(w) {
    if (window.EvoluaVisual) return window.EvoluaVisual.renderWeight(w);

    if (w.length < 2) {

        $('chart').innerHTML = `
            <div class="empty">
                São necessárias pelo menos duas pesagens
                neste período para desenhar o gráfico.
            </div>
        `;

        return;
    }


    // Dimensões do gráfico.

    const W = 320;
    const H = 175;

    const L = 42;
    const R = 12;
    const T = 12;
    const B = 30;


    // Limites dos valores.

    const min = Math.min(...w.map(x => x.weight));

    const max = Math.max(...w.map(x => x.weight));

    const pad = Math.max(0.5, (max - min) * 0.15);

    const lo = min - pad;

    const hi = max + pad;


    // Intervalo de datas.

    const a = parseDate(w[0].date).getTime();

    const b = parseDate(w.at(-1).date).getTime();


    // Coordenadas dos pontos.

    const x = v => {
        return L +
            (parseDate(v.date).getTime() - a) /
            (b - a) *
            (W - L - R);
    };

    const y = v => {
        return T +
            (hi - v) /
            (hi - lo) *
            (H - T - B);
    };


    // Linhas horizontais do gráfico.

    let grid = '';

    for (let i = 0; i < 4; i++) {

        const v = lo + (hi - lo) * i / 3;

        const yy = y(v);

        grid += `
            <line
                x1="${L}"
                x2="${W - R}"
                y1="${yy}"
                y2="${yy}"
                stroke="var(--line)"
            />

            <text
                x="${L - 5}"
                y="${yy + 4}"
                text-anchor="end"
                fill="var(--muted)"
                font-size="10">

                ${num(v, 1)}

            </text>
        `;
    }


    // Pontos da linha de evolução.

    const pts = w.map(v => {

        return `${x(v)},${y(v.weight)}`;

    }).join(' ');


    // Renderização do gráfico SVG.

    $('chart').innerHTML = `

        <svg
            viewBox="0 0 ${W} ${H}"
            role="img"
            aria-label="Gráfico das pesagens em quilogramas">

            ${grid}

            <polyline
                points="${pts}"
                fill="none"
                stroke="var(--accent)"
                stroke-width="2.5"
                stroke-linejoin="round"
            />

            ${w.map(v => `

                <circle
                    cx="${x(v)}"
                    cy="${y(v.weight)}"
                    r="3"
                    fill="var(--accent)">

                    <title>
                        ${fmtDate(v.date)}: ${num(v.weight, 1)} kg
                    </title>

                </circle>

            `).join('')}

            <text
                x="${L}"
                y="${H - 8}"
                fill="var(--muted)"
                font-size="10">

                ${shortDate(w[0].date)}

            </text>

            <text
                x="${W - R}"
                y="${H - 8}"
                text-anchor="end"
                fill="var(--muted)"
                font-size="10">

                ${shortDate(w.at(-1).date)}

            </text>

        </svg>
    `;
}


// ==================================================
// 11. CONFIGURAÇÕES E RENDERIZAÇÃO
// ==================================================

function renderSettings() {
    $('profile-name').value = profileName();

    $('water-goal').value =
        state.settings.waterGoal || '';


    // Lista de alimentos personalizados.

    $('catalog-count').textContent = FOODS.length + state.foods.length;
    $('custom-foods').innerHTML = state.foods.map(f => `

        <div class="list-row">

            <div>

                <strong>${esc(f.name)}</strong>

                <small>
                    ${num(f.kcal, 1)} kcal ·
                    ${num(f.protein, 1)} g proteína / 100 g
                </small>

            </div>

            <button
                class="icon-button"
                data-delete-food="${esc(f.id)}"
                aria-label="Remover alimento">

                ×

            </button>

        </div>

    `).join('');
}


// Atualiza todas as telas.

function render() {

    renderHome();

    renderHistory();

    renderEvolution();

    renderSettings();
    window.EvoluaVisual?.refresh();
}


// ==================================================
// 12. MODAIS E FORMULÁRIOS
// ==================================================

function openModal(title, date, html, handler) {

    $('modal-title').textContent = title;

    $('modal-date').textContent = date
        ? longDate(date) + ' · ' + fmtDate(date)
        : '';

    $('modal-body').innerHTML = html;

    $('modal-error').textContent = '';

    modalHandler = handler;

    $('modal').showModal();
}


// Fecha a janela de registro.

function closeModal() {

    if ($('modal').open) {

        $('modal').close();
    }

    modalHandler = null;
}


// Exibe erros no formulário.

function fail(msg) {

    $('modal-error').textContent = msg;

    return false;
}


// Envio do formulário.

$('modal-form').addEventListener('submit', e => {

    e.preventDefault();

    $('modal-error').textContent = '';

    if (modalHandler && modalHandler() !== false) {

        closeModal();

        toast('Registro salvo.');
    }
});


// Botões para fechar o modal.

$('close-modal').onclick = closeModal;

$('cancel-modal').onclick = closeModal;

$('modal').addEventListener('close', () => {

    modalHandler = null;
});


// ==================================================
// 13. REGISTRO DE PESO
// ==================================================

function openWeight(date) {

    if (date > today()) {
        return;
    }

    const old = getDay(date).weight;

    openModal(

        'Registrar peso',

        date,

        `
            <label>

                Peso (kg)

                <input
                    id="weight-input"
                    type="number"
                    step="0.1"
                    min="1"
                    max="1000"
                    required
                    value="${old ?? ''}"
                    placeholder="Ex.: 85,5">

            </label>

            <small>
                Próxima pesagem:
                três dias após este registro.
            </small>

            ${old
                ? '<button type="button" id="delete-weight" class="delete-link">Excluir pesagem</button>'
                : ''}
        `,

        () => {

            const v = Number($('weight-input').value);

            if (!isNumber(v, 1, 1000)) {

                return fail('Informe um peso válido.');
            }

            return updateDay(date, d => {

                d.weight = v;
            });
        }
    );


    // Excluir uma pesagem existente.

    if (old) {

        $('delete-weight').onclick = () => {

            if (
                confirm('Excluir esta pesagem?') &&
                updateDay(date, d => delete d.weight)
            ) {

                closeModal();

                toast('Pesagem excluída.');
            }
        };
    }
}


// ==================================================
// 14. REGISTRO DE ÁGUA
// ==================================================

function openWater(mode) {

    const date = selected;

    const old = getDay(date).water || 0;

    openModal(

        mode === 'edit'
            ? 'Corrigir total de água'
            : 'Adicionar água',

        date,

        `
            <label>

                Quantidade em ml

                <input
                    id="water-input"
                    type="number"
                    min="${mode === 'edit' ? 0 : 1}"
                    max="100000"
                    step="1"
                    required
                    value="${mode === 'edit' ? old : ''}"
                    placeholder="Ex.: 250">

            </label>
        `,

        () => {

            const v = Number($('water-input').value);

            const total = mode === 'edit'
                ? v
                : old + v;

            if (!isNumber(total, 0, 100000)) {

                return fail('Informe uma quantidade válida.');
            }

            return updateDay(date, d => {

                d.water = total;
            });
        }
    );
}


// ==================================================
// 15. REGISTRO DE APLICAÇÃO
// ==================================================

function openTreatment() {

    const date = selected;

    const old = getDay(date).treatment;

    const now = new Date();

    const currentTime =
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    openModal(

        'Registrar aplicação',

        date,

        `
            <label>

                Horário

                <input
                    id="med-time"
                    type="time"
                    value="${esc(old?.time || currentTime)}"
                    required>

            </label>

            <label>

                Dosagem conforme prescrição (opcional)

                <input
                    id="med-dose"
                    maxlength="80"
                    value="${esc(old?.dose)}"
                    placeholder="Anote a dose efetivamente utilizada">

            </label>

            <label>

                Observações ou sintomas (opcional)

                <textarea
                    id="med-notes"
                    maxlength="2000"
                    placeholder="Como você se sentiu?">${esc(old?.notes)}</textarea>

            </label>

            <small>
                Apenas confirme se a aplicação já aconteceu.
                O app não orienta doses ou mudanças de datas.
            </small>

            ${old
                ? '<button type="button" class="delete-link" id="delete-med">Excluir registro</button>'
                : ''}
        `,

        () => updateDay(date, d => {

            d.treatment = {

                time: $('med-time').value,

                dose: $('med-dose').value.trim(),

                notes: $('med-notes').value.trim()
            };
        })
    );


    // Excluir registro de aplicação.

    if (old) {

        $('delete-med').onclick = () => {

            if (
                confirm('Excluir esta aplicação do histórico?') &&
                updateDay(date, d => delete d.treatment)
            ) {

                closeModal();

                toast('Registro excluído.');
            }
        };
    }
}


// ==================================================
// 16. REGISTRO DE REFEIÇÕES
// ==================================================

function openMeal(id) {
    const m = MEALS.find(x => x.id === id), date = selected;
    if (!m || date > today()) return;
    const old = getDay(date).meals[id];
    const catalog = () => [...FOODS, ...state.foods];
    const emptyRow = () => ({foodId:'',name:'',kcal:0,protein:0,grams:0,query:'',quantity:'',unit:'g',warning:''});
    let draft = (old?.items || []).map(i => ({...i,query:i.name,quantity:i.grams,unit:'g',warning:''}));
    let recognition = null;
    openModal(m.name,date,`
      <div class="skip-row"><input id="meal-skip" type="checkbox" ${old?.status==='skipped'?'checked':''}><label for="meal-skip">Não realizei esta refeição</label></div>
      <div id="meal-fields" class="stack">
        <section class="smart-meal">
          <div class="smart-title"><strong>⚡ Refeição inteligente</strong><span>LOCAL</span></div>
          <small>Descreva tudo de uma vez, com quantidades e preparo.</small>
          <label for="meal-text">O que você comeu?</label>
          <textarea id="meal-text" maxlength="3000" placeholder="150g de arroz, 2 colheres de feijão e 2 ovos fritos"></textarea>
          <div class="smart-actions"><button type="button" id="parse-meal" class="button primary">Interpretar refeição</button><button type="button" id="voice-meal" class="button secondary">🎙 Falar</button></div>
          <small id="voice-status" role="status">No iPhone, você também pode usar o microfone do teclado. O reconhecimento do navegador pode enviar áudio ao serviço de voz.</small>
          <div id="parse-status" role="status" aria-live="polite"></div>
        </section>
        <div class="smart-title"><strong>Alimentos da refeição</strong><small>${catalog().length} no catálogo</small></div>
        <div id="food-rows" class="stack"></div>
        <button type="button" id="add-food-row" class="button secondary">+ Adicionar alimento manualmente</button>
        <button type="button" id="quick-food" class="text-button">Cadastrar alimento que não está na lista</button>
        <div class="meal-totals"><div><small>Calorias estimadas</small><strong id="meal-kcal">0 kcal</strong></div><div><small>Proteínas</small><strong id="meal-protein">0 g</strong></div></div>
        <small>Pesos caseiros e valores nutricionais são estimativas. Confira o peso comestível, preparo e rótulo. Inclua óleo e molhos extras separadamente.</small>
        <label>Observações (opcional)<textarea id="meal-note" maxlength="3000" placeholder="Ex.: comi fora de casa">${esc(old?.note)}</textarea></label>
      </div>
      ${old?'<button type="button" id="delete-meal" class="delete-link">Excluir registro</button>':''}
    `,()=>{
      if ($('meal-skip').checked) return updateDay(date,d=>{d.meals[id]={status:'skipped',note:'',items:[]};});
      if ($('meal-text').value.trim()) return fail('Interprete a refeição digitada e confirme os alimentos antes de salvar.');
      const note=$('meal-note').value.trim();
      if (draft.some(r=>!r.foodId||!r.name||!isNumber(r.grams,.01,100000))) return fail('Confira todos os alimentos e informe o peso em gramas.');
      if (!draft.length && !note) return fail('Adicione alimentos ou escreva uma observação para registrar sem cálculo.');
      if (draft.some(r=>r.warning)) return fail('Confirme as sugestões pendentes de alimento, preparo e quantidade.');
      return updateDay(date,d=>{d.meals[id]={status:'done',note,items:draft.map(({foodId,name,kcal,protein,grams})=>({foodId,name,kcal,protein,grams}))};});
    });
    const alive=()=> $('modal').open && $('meal-text');
    const stopVoice=()=>{if(recognition){try{recognition.abort();}catch{} recognition=null;}};
    $('modal').addEventListener('close',stopVoice,{once:true});
    function toggle(){const skipped=$('meal-skip').checked; $('meal-fields').hidden=skipped; $('meal-fields').querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=skipped);if(skipped)stopVoice();}
    $('meal-skip').onchange=toggle;
    if(old) $('delete-meal').onclick=()=>{if(confirm('Excluir o registro desta refeição?')&&updateDay(date,d=>delete d.meals[id])){closeModal();toast('Refeição excluída.');}};
    function updateTotals(){const t=sumItems(draft);$('meal-kcal').textContent=`${num(t.kcal)} kcal`;$('meal-protein').textContent=`${num(t.protein,1)} g`;}
    function rowFoods(r){const all=catalog();const found=MealTools.find(r.query||'',all,35).map(x=>x.food);const saved=all.find(f=>f.id===r.foodId)||(r.foodId?{id:r.foodId,name:r.name,kcal:r.kcal,protein:r.protein}:null);if(saved&&!found.some(f=>f.id===saved.id))found.unshift(saved);return found;}
    function options(r){return '<option value="">Escolha o alimento...</option>'+rowFoods(r).map(f=>`<option value="${esc(f.id)}" ${f.id===r.foodId?'selected':''}>${esc(f.name)}</option>`).join('');}
    function drawRows(){
      $('food-rows').innerHTML=draft.length?draft.map((r,i)=>`<div class="food-row smart-row">
        <div class="smart-title"><strong>Alimento ${i+1}</strong><button type="button" class="icon-button" data-remove-row="${i}" aria-label="Remover alimento">×</button></div>
        <label>Buscar alimento ou preparo<input type="search" data-search="${i}" value="${esc(r.query)}" placeholder="Ex.: frango grelhado" autocomplete="off"></label>
        <label>Resultado da busca<select data-food-select="${i}">${options(r)}</select></label>
        <div class="portion-grid"><label>Quantidade<input type="number" min="0.01" max="100000" step="any" inputmode="decimal" data-qty="${i}" value="${r.quantity??''}" placeholder="Ex.: 2"></label><label>Medida<select data-unit="${i}">${Object.entries(MealTools.units).map(([u,t])=>`<option value="${u}" ${r.unit===u?'selected':''}>${t}</option>`).join('')}</select></label></div>
        <div class="portion-grid"><label>Peso comestível (g)<input type="number" min="0.01" max="100000" step="any" inputmode="decimal" data-grams="${i}" value="${r.grams||''}" placeholder="Informe o peso"></label><div class="row-nutri"><small id="row-factor-${i}">${factorLabel(r)}</small><strong id="row-kcal-${i}">${num(r.kcal*r.grams/100)} kcal</strong><small id="row-protein-${i}">${num(r.protein*r.grams/100,1)} g proteína</small></div></div>
        <div id="row-warning-${i}" class="review-warning" ${r.warning?'':'hidden'}>${esc(r.warning)}</div>
        <button type="button" class="button secondary confirm-food" data-confirm="${i}" ${r.warning?'':'hidden'}>Confirmar alimento e quantidade</button>
      </div>`).join(''):'<small>Nenhum alimento adicionado. Digite uma refeição acima ou adicione manualmente.</small>';
      updateTotals();toggle();
    }
    function factorLabel(r){const f=MealTools.factor(r,r.unit);return r.unit==='g'?'Peso informado diretamente':f?`1 ${MealTools.units[r.unit]} ≈ ${num(f,2)} g`:'Sem referência: pese e informe os gramas';}
    function updateRow(i){const r=draft[i];$(`row-kcal-${i}`).textContent=`${num(r.kcal*r.grams/100)} kcal`;$(`row-protein-${i}`).textContent=`${num(r.protein*r.grams/100,1)} g proteína`;$(`row-factor-${i}`).textContent=factorLabel(r);const w=$(`row-warning-${i}`);w.textContent=r.warning||'';w.hidden=!r.warning;const b=$('food-rows').querySelector(`[data-confirm="${i}"]`);b.hidden=!r.warning;updateTotals();}
    function convert(i){const r=draft[i];const f=MealTools.factor(r,r.unit);r.grams=r.foodId&&f&&Number(r.quantity)>0?Math.round(f*Number(r.quantity)*100)/100:0;$('food-rows').querySelector(`[data-grams="${i}"]`).value=r.grams||'';if(r.unit!=='g'&&r.unit!=='kg')r.warning=f?'Confira o peso estimado da porção.':'Medida sem referência: informe o peso em gramas.';updateRow(i);}
    $('food-rows').oninput=e=>{
      const el=e.target;
      if(el.matches('[data-search]')){const i=Number(el.dataset.search),r=draft[i];r.query=el.value;$('food-rows').querySelector(`[data-food-select="${i}"]`).innerHTML=options(r);r.warning='Selecione o resultado da busca e confirme.';updateRow(i);}
      if(el.matches('[data-qty]')){const i=Number(el.dataset.qty);draft[i].quantity=el.value;convert(i);}
      if(el.matches('[data-grams]')){const i=Number(el.dataset.grams),r=draft[i];r.grams=Math.max(0,Number(el.value)||0);if(r.unit==='g'){r.quantity=el.value;$('food-rows').querySelector(`[data-qty="${i}"]`).value=el.value;}updateRow(i);}
    };
    $('food-rows').onchange=e=>{const el=e.target;
      if(el.matches('[data-food-select]')){const i=Number(el.dataset.foodSelect),r=draft[i],f=rowFoods(r).find(x=>x.id===el.value);Object.assign(r,f?{foodId:f.id,name:f.name,kcal:f.kcal,protein:f.protein}:{foodId:'',name:'',kcal:0,protein:0});r.warning=r.warning?'Confira o alimento, preparo e quantidade.':'';convert(i);}
      if(el.matches('[data-unit]')){const i=Number(el.dataset.unit);draft[i].unit=el.value;convert(i);}
    };
    $('food-rows').onclick=e=>{const remove=e.target.closest('[data-remove-row]'),confirmBtn=e.target.closest('[data-confirm]');if(remove){draft.splice(Number(remove.dataset.removeRow),1);drawRows();}if(confirmBtn){const i=Number(confirmBtn.dataset.confirm),r=draft[i];if(!r.foodId||!isNumber(r.grams,.01,100000))return fail('Selecione o alimento e informe um peso válido.');r.warning='';$('modal-error').textContent='';updateRow(i);}};
    $('add-food-row').onclick=()=>{draft.push(emptyRow());drawRows();};
    $('parse-meal').onclick=()=>{
      const text=$('meal-text').value.trim();if(!text)return fail('Digite ou dite a refeição primeiro.');
      const parsed=MealTools.parse(text,catalog());if(!parsed.length)return fail('Não encontrei alimentos. Separe os itens por vírgula.');
      if(draft.some(r=>r.foodId)&&!confirm('Adicionar estes alimentos aos já registrados nesta refeição?'))return;
      draft=draft.filter(r=>r.foodId||r.query||r.grams);
      for(const item of parsed){const f=item.food;draft.push({...emptyRow(),foodId:f?.id||'',name:f?.name||'',kcal:f?.kcal||0,protein:f?.protein||0,query:item.query,quantity:item.amount??'',unit:item.unit,grams:item.grams,warning:item.warning||'Confira o alimento e a quantidade.'});}
      $('meal-text').value='';$('parse-status').textContent=`${parsed.length} item(ns) interpretado(s). Revise e confirme cada sugestão abaixo.`;$('modal-error').textContent='';drawRows();
    };
    const Voice=window.SpeechRecognition||window.webkitSpeechRecognition;
    $('voice-meal').onclick=()=>{
      if(recognition){stopVoice();$('voice-meal').textContent='🎙 Falar';return;}
      if(!Voice){$('meal-text').focus();$('voice-status').textContent='Reconhecimento direto indisponível neste navegador. Use o microfone do teclado para ditar.';return;}
      if(!window.isSecureContext){$('voice-status').textContent='O microfone exige HTTPS ou localhost. Use o ditado do teclado.';return;}
      if(!confirm('O navegador pode processar o áudio em um serviço externo. Iniciar reconhecimento de voz?'))return;
      const r=new Voice();recognition=r;r.lang='pt-BR';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
      r.onstart=()=>{if(alive()&&recognition===r){$('voice-meal').textContent='⏹ Parar';$('voice-status').textContent='Ouvindo… fale os alimentos e quantidades.';}};
      r.onresult=e=>{if(alive()&&recognition===r){const t=Array.from(e.results).map(x=>x[0].transcript).join(' ');$('meal-text').value=[$('meal-text').value.trim(),t].filter(Boolean).join(', ');$('voice-status').textContent='Texto recebido. Revise e toque em Interpretar refeição.';}};
      r.onerror=e=>{if(alive()&&recognition===r)$('voice-status').textContent=`Não foi possível reconhecer a voz (${e.error}). Use o ditado do teclado ou digite.`;};
      r.onend=()=>{if(recognition===r){recognition=null;if(alive())$('voice-meal').textContent='🎙 Falar';}};
      try{r.start();}catch{recognition=null;$('voice-status').textContent='Microfone indisponível. Use o ditado do teclado.';}
    };
    $('quick-food').onclick=()=>{
      if($('quick-food-form'))return;
      const box=document.createElement('div');box.id='quick-food-form';box.className='food-row';box.innerHTML=foodFields('quick')+'<button type="button" class="button secondary" id="quick-save">Salvar novo alimento</button>';$('quick-food').after(box);
      $('quick-save').onclick=()=>{const f=readFood('quick');if(!f)return;const next=clone();next.foods.push(f);if(!persist(next))return;const row={...emptyRow(),foodId:f.id,name:f.name,kcal:f.kcal,protein:f.protein,query:f.name};const i=draft.findIndex(r=>!r.foodId&&!r.grams);if(i>=0)draft[i]=row;else draft.push(row);box.remove();drawRows();$('modal-error').textContent='';};
    };
    drawRows();
}


// ==================================================
// 17. CADASTRO DE ALIMENTOS
// ==================================================

function foodFields(prefix) {

    return `
        <label>

            Nome do alimento e preparo

            <input
                id="${prefix}-name"
                maxlength="100"
                placeholder="Ex.: carne assada">

        </label>

        <label>

            Calorias por 100 g

            <input
                id="${prefix}-kcal"
                type="number"
                min="0"
                max="1000"
                step="any"
                placeholder="Ex.: 200">

        </label>

        <label>

            Proteínas por 100 g

            <input
                id="${prefix}-protein"
                type="number"
                min="0"
                max="100"
                step="any"
                placeholder="Ex.: 25">

        </label>
    `;
}


// Recupera e valida os dados do alimento.

function readFood(prefix) {

    const name = $(`${prefix}-name`).value.trim();

    const ks = $(`${prefix}-kcal`).value;

    const ps = $(`${prefix}-protein`).value;

    const kcal = Number(ks);

    const protein = Number(ps);

    if (
        !name ||
        !ks ||
        !ps ||
        !isNumber(kcal, 0, 1000) ||
        !isNumber(protein, 0, 100)
    ) {

        fail(
            'Informe nome, calorias e proteínas por 100 g com valores válidos.'
        );

        return null;
    }

    return {

        id: 'custom-' +
            Date.now() +
            '-' +
            Math.random().toString(36).slice(2, 8),

        name,

        kcal,

        protein
    };
}


// Abre a janela de cadastro.

function openFood() {

    openModal(

        'Cadastrar alimento',

        null,

        foodFields('food'),

        () => {

            const f = readFood('food');

            if (!f) {
                return false;
            }

            const next = clone();

            next.foods.push(f);

            if (!persist(next)) {
                return false;
            }

            renderSettings();

            return true;
        }
    );
}


// ==================================================
// 18. EVENTOS E NAVEGAÇÃO
// ==================================================

document.addEventListener('click', e => {

    const b = e.target.closest('button');

    if (!b) {
        return;
    }

    const d = b.dataset;


    // Navegação entre páginas.

    if (d.tab) {

        switchTab(d.tab);


    // Seleção de dia.

    } else if (d.date) {

        selectDay(d.date);


    // Registro de refeição.

    } else if (d.meal) {

        openMeal(d.meal);


    // Consulta ao histórico.

    } else if (d.history) {

        selected = d.history;

        switchTab('home');


    // Edição de pesagem.

    } else if (d.weightDate) {

        selected = d.weightDate;

        openWeight(selected);


    // Registro rápido de água.

    } else if (d.water) {

        if (selected > today()) {
            return;
        }

        const v = getDay(selected).water + Number(d.water);

        if (
            v <= 100000 &&
            updateDay(selected, x => x.water = v)
        ) {

            toast('Água registrada.');
        }


    // Exclusão de alimento personalizado.

    } else if (
        d.deleteFood &&
        confirm(
            'Remover alimento da lista? Os registros antigos serão mantidos.'
        )
    ) {

        const next = clone();

        next.foods = next.foods.filter(
            f => f.id !== d.deleteFood
        );

        if (persist(next)) {

            render();

            toast('Alimento removido.');
        }
    }
});


// Controles do calendário.

$('prev-week').onclick = () => {
    selectDay(addDays(selected, -7));
};

$('next-week').onclick = () => {
    selectDay(addDays(selected, 7));
};

$('today').onclick = () => {
    selectDay(today());
};

$('date-picker').onchange = e => {
    selectDay(e.target.value);
};


// Botões de registro.

$('add-weight').onclick = () => {
    openWeight(selected);
};

$('water-custom').onclick = () => {
    openWater('add');
};

$('water-edit').onclick = () => {
    openWater('edit');
};

$('treatment-button').onclick = openTreatment;

$('chart-period').onchange = renderEvolution;

$('new-food').onclick = openFood;


// ==================================================
// 19. PREFERÊNCIAS
// ==================================================

// Primeiro acesso: somente nome, sem descartar registros anteriores.
function showWelcome() {
    if (profileName() || storageBlocked || $('welcome').open) return;
    $('welcome-existing').hidden = !(Object.keys(state.days).length || state.foods.length);
    $('welcome-name').value = '';
    $('welcome-error').textContent = '';
    $('welcome').showModal();
}
function saveProfileName(value) {
    const name = normalizeName(value);
    if (!validName(name)) return false;
    const next = clone();
    next.settings.name = name;
    return persist(next);
}
$('welcome').addEventListener('cancel', e => e.preventDefault());
$('welcome-form').onsubmit = e => {
    e.preventDefault();
    const name = normalizeName($('welcome-name').value);
    if (!validName(name)) { $('welcome-error').textContent = 'Informe um nome de até 60 caracteres.'; return; }
    if (!saveProfileName(name)) { $('welcome-error').textContent = 'Não foi possível salvar. Verifique o armazenamento do navegador e tente novamente.'; return; }
    $('welcome').close();
    render();
    toast('Bem-vindo ao seu diário!');
};
$('profile-form').onsubmit = e => {
    e.preventDefault();
    const name = normalizeName($('profile-name').value);
    if (!validName(name)) { $('profile-error').textContent = 'Informe um nome de até 60 caracteres.'; return; }
    if (!saveProfileName(name)) { $('profile-error').textContent = 'Não foi possível salvar o nome.'; return; }
    $('profile-error').textContent = '';
    render();
    toast('Nome atualizado.');
};

$('settings-form').onsubmit = e => {

    e.preventDefault();

    const goal = Number($('water-goal').value || 0);

    if (!isNumber(goal, 0, 20000)) {
        return;
    }

    const next = clone();

    next.settings.waterGoal = goal;

    if (persist(next)) {

        render();

        toast('Preferências salvas.');
    }
};


// ==================================================
// 20. EXPORTAÇÃO, IMPORTAÇÃO E LIMPEZA
// ==================================================

// Exporta os dados para um arquivo JSON.

$('export').onclick = () => {

    const blob = new Blob(

        [JSON.stringify(state, null, 2)],

        {
            type: 'application/json'
        }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `evolua-backup-${today()}.json`;

    document.body.append(a);

    a.click();

    a.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);
};


// Seleciona um arquivo de backup.

$('import').onclick = () => {

    $('import-file').click();
};


// Restaura o backup selecionado.

$('import-file').onchange = async e => {

    const f = e.target.files[0];

    e.target.value = '';

    if (!f) {
        return;
    }

    try {

        const x = JSON.parse(await f.text());

        if (!validBackup(x)) {

            throw Error('Formato de backup inválido.');
        }

        if (
            confirm(
                'Restaurar este backup? Os dados atuais serão substituídos.'
            )
        ) {

            x.settings.name = profileName() || normalizeName(x.settings.name);
            if (persist(x, true)) {

                render();

                toast('Backup restaurado.');
                showWelcome();
            }
        }

    } catch (err) {

        alert(
            'Não foi possível restaurar: ' + err.message
        );
    }
};


// Apaga todos os dados do aplicativo.

$('reset').onclick = () => {

    if (
        confirm(
            'Apagar definitivamente todos os registros e a meta de hidratação deste navegador? Seu nome e aparência serão mantidos. Faça um backup antes.'
        )
    ) {

        const next = fresh();
        next.settings.name = profileName();
        if (persist(next, true)) {

            render();

            toast('Registros apagados.');
            showWelcome();
        }
    }
};


// ==================================================  
// 21. INICIALIZAÇÃO E PWA
// ==================================================

let lastSeen = today();


// Atualiza a data quando o aplicativo volta a ser aberto.

document.addEventListener('visibilitychange', () => {

    if (!document.hidden) {

        if (selected === lastSeen) {

            selected = today();
        }

        lastSeen = today();

        render();
    }
});


// Inicializa o aplicativo.

render();
showWelcome();


// Registra o Service Worker para funcionamento offline.

if (
    'serviceWorker' in navigator &&
    ['http:', 'https:'].includes(location.protocol)
) {

    window.addEventListener('load', () => {

        navigator.serviceWorker

            .register('./sw.js')

            .catch(e => {

                console.warn(
                    'Modo offline indisponível:',
                    e
                );
            });
    });
}


// ==================================================
// FIM DO ARQUIVO — EVOLUA
// ==================================================
