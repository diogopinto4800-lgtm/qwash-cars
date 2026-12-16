const http = require('http');

function request(url, userAgent) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: url,
            method: 'GET',
            headers: { 'User-Agent': userAgent }
        };
        http.get(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        }).on('error', reject);
    });
}

const UA_DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const UA_MOBILE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

async function runDeviceTests(deviceType, userAgent, times = 300) {
    console.log(`\n=== INICIANDO ${times} TESTES (${deviceType.toUpperCase()}) ===\n`);

    let passed = 0;
    let failed = 0;

    for (let i = 1; i <= times; i++) {
        let iterFailed = false;
        const checks = [
            { route: '/', expect: 'QWASH CARS', desc: 'Home' },
            { route: '/styles.css', expect: 'hero-car-img', desc: 'CSS' },
            { route: '/scripts.js', expect: 'initLenis', desc: 'JS' },
            { route: '/assets/audi-before.jpg', expectBinary: true, desc: 'Car Image' },
            { route: '/api/admin/bookings', expect: 'bookings', desc: 'API' }
        ];

        for (const c of checks) {
            try {
                const res = await request(c.route, userAgent);
                if (res.status !== 200) {
                    iterFailed = true;
                } else if (!c.expectBinary && !res.data.includes(c.expect)) {
                    iterFailed = true;
                }
            } catch (e) {
                iterFailed = true;
            }
        }

        if (iterFailed) {
            failed++;
        } else {
            passed++;
        }

        if (i % 100 === 0) {
            console.log(`[${deviceType}] Progresso: ${i}/${times} concluídos...`);
        }
    }

    console.log(`\n--- RESULTADOS (${deviceType.toUpperCase()}) ---`);
    console.log(`Total: ${times}`);
    console.log(`Passaram: ${passed}`);
    console.log(`Falharam: ${failed}`);
    return { passed, failed };
}

async function runAll() {
    const desktopResults = await runDeviceTests('desktop', UA_DESKTOP, 100);
    const mobileResults = await runDeviceTests('mobile', UA_MOBILE, 500);

    console.log('\n========================================');
    console.log('RESUMO GERAL DOS TESTES');
    console.log('========================================');
    console.log(`Desktop (100x): ${desktopResults.passed}/100 (${((desktopResults.passed/100)*100).toFixed(1)}%)`);
    console.log(`Mobile (500x):  ${mobileResults.passed}/500 (${((mobileResults.passed/500)*100).toFixed(1)}%)`);
    console.log('========================================\n');
}

runAll().catch(console.error);
