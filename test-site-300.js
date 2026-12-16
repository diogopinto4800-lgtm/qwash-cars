const http = require('http');

function request(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        }).on('error', reject);
    });
}

const checks = [
    { route: '/', status: 200, desc: 'Página inicial' },
    { route: '/styles.css', status: 200, desc: 'CSS principal' },
    { route: '/scripts.js', status: 200, desc: 'JavaScript principal' },
    { route: '/assets/audi-before.jpg', status: 200, desc: 'Imagem original do carro' },
    { route: '/assets/logo.jpg', status: 200, desc: 'Logo Qwash Cars' },
    { route: '/assets/seat-1.jpg', status: 200, desc: 'Imagem SEAT' },
    { route: '/admin.html', status: 200, desc: 'Painel Admin' },
    { route: '/api/admin/bookings', status: 200, desc: 'API bookings' },
];

const contentChecks = [
    { route: '/', str: 'QWASH CARS', desc: 'Título principal' },
    { route: '/', str: 'Lavagem Simples', desc: 'Serviço Lavagem Simples' },
    { route: '/', str: 'Lavagem Premium', desc: 'Serviço Lavagem Premium' },
    { route: '/', str: 'Lavagem de Estofos', desc: 'Serviço Lavagem de Estofos' },
    { route: '/', str: 'Lavagem ao Domicílio', desc: 'Serviço Lavagem ao Domicílio' },
    { route: '/', str: 'MARCAR AGORA', desc: 'Botão Marcar Agora' },
    { route: '/', str: 'VER SERVIÇOS', desc: 'Botão Ver Serviços' },
    { route: '/', str: 'OS NOSSOS TRABALHOS', desc: 'Seção Galeria' },
    { route: '/', str: 'Audi A5', desc: 'Projeto Audi A5' },
    { route: '/', str: 'SEAT Ateca', desc: 'Projeto SEAT Ateca' },
    { route: '/', str: 'VW Golf', desc: 'Projeto VW Golf' },
    { route: '/', str: 'diogopinto2800@gmail.com', desc: 'Email de contato' },
    { route: '/', str: 'Albufeira', desc: 'Localização Albufeira' },
    { route: '/', str: 'bookingForm', desc: 'Formulário de booking' },
    { route: '/', str: 'service', desc: 'Campo serviço' },
    { route: '/', str: 'marqueeTrack', desc: 'Marquee depoimentos' },
    { route: '/', str: 'projectModal', desc: 'Modal de projetos' },
    { route: '/styles.css', str: 'hero-car-img', desc: 'CSS hero-car-img presente' },
    { route: '/styles.css', str: 'hero-car-showcase', desc: 'CSS hero-car-showcase presente' },
    { route: '/scripts.js', str: 'initLenis', desc: 'JS Lenis inicializado' },
    { route: '/scripts.js', str: 'initGSAP', desc: 'JS GSAP inicializado' },
    { route: '/scripts.js', str: 'initProjectModal', desc: 'JS Modal de projetos' },
    { route: '/scripts.js', str: 'initServiceSelection', desc: 'JS Seleção de serviço' },
];

async function runSingleTest(iteration) {
    const errors = [];
    let passed = 0;
    let total = 0;

    for (const check of checks) {
        total++;
        try {
            const r = await request(`http://localhost:3000${check.route}`);
            if (r.status === check.status) passed++;
            else errors.push(`${check.desc} (${check.route}): esperava ${check.status}, obteve ${r.status}`);
        } catch (e) {
            total++;
            errors.push(`${check.desc} (${check.route}): ${e.message}`);
        }
    }

    for (const check of contentChecks) {
        total++;
        try {
            const r = await request(`http://localhost:3000${check.route}`);
            if (r.data.includes(check.str)) passed++;
            else errors.push(`${check.desc}: "${check.str}" não encontrado`);
        } catch (e) {
            total++;
            errors.push(`${check.desc}: ${e.message}`);
        }
    }

    return { iteration, passed, total, errors };
}

async function runTests(times = 300) {
    console.log(`\n=== EXECUTANDO ${times} TESTES NO SITE QWASH CARS ===\n`);

    let grandTotal = 0, grandPassed = 0, grandFailed = 0;
    const persistentErrors = {};

    for (let i = 1; i <= times; i++) {
        const result = await runSingleTest(i);
        grandTotal += result.total;
        grandPassed += result.passed;
        grandFailed += result.total - result.passed;

        for (const err of result.errors) {
            persistentErrors[err] = (persistentErrors[err] || 0) + 1;
        }

        if (result.errors.length > 0) {
            console.log(`[${i}] ${result.passed}/${result.total} passam | Erros: ${result.errors.length}`);
            result.errors.forEach(e => console.log(`    ✗ ${e}`));
        } else if (i % 50 === 0) {
            console.log(`[${i}] ${result.passed}/${result.total} passam | OK`);
        }
    }

    console.log('\n=== RESUMO FINAL ===');
    console.log(`Total de testes: ${grandTotal}`);
    console.log(`Passaram: ${grandPassed}`);
    console.log(`Falharam: ${grandFailed}`);
    console.log(`Taxa de sucesso: ${((grandPassed / grandTotal) * 100).toFixed(2)}%`);

    console.log('\nErros persistentes:');
    Object.entries(persistentErrors)
        .filter(([_, count]) => count > times * 0.05)
        .sort((a, b) => b[1] - a[1])
        .forEach(([error, count]) => {
            console.log(`  - ${error} (${count}/${times} vezes)`);
        });
}

runTests(300).catch(console.error);