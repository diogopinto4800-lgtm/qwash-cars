const http = require('http');
const fs = require('fs');
const path = require('path');

// Testa se o site está acessível
async function testSite() {
    const results = {
        total: 0,
        passed: 0,
        failed: 0,
        errors: []
    };

    // Função auxiliar para fazer request HTTP
    function request(url) {
        return new Promise((resolve, reject) => {
            http.get(url, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve({ status: res.statusCode, data }));
            }).on('error', reject);
        });
    }

    // Testar rota principal
    async function testRoute(route, expectedStatus = 200, description) {
        results.total++;
        try {
            const result = await request(`http://localhost:3000${route}`);
            if (result.status === expectedStatus) {
                results.passed++;
                console.log(`✓ ${description} (${route})`);
            } else {
                results.failed++;
                results.errors.push(`${description} (${route}): Expected ${expectedStatus}, got ${result.status}`);
                console.log(`✗ ${description} (${route}): Expected ${expectedStatus}, got ${result.status}`);
            }
        } catch (error) {
            results.failed++;
            results.errors.push(`${description} (${route}): ${error.message}`);
            console.log(`✗ ${description} (${route}): ${error.message}`);
        }
    }

    // Testar conteúdo específico na página
    async function testContent(route, searchString, description) {
        results.total++;
        try {
            const result = await request(`http://localhost:3000${route}`);
            if (result.data.includes(searchString)) {
                results.passed++;
                console.log(`✓ ${description}`);
            } else {
                results.failed++;
                results.errors.push(`${description}: String "${searchString}" not found`);
                console.log(`✗ ${description}: String "${searchString}" not found`);
            }
        } catch (error) {
            results.failed++;
            results.errors.push(`${description}: ${error.message}`);
            console.log(`✗ ${description}: ${error.message}`);
        }
    }

    console.log('\n=== INICIANDO TESTES DO SITE QWASH CARS ===\n');

    // 1. Testar rotas principais
    await testRoute('/', 200, 'Página inicial');
    await testRoute('/styles.css', 200, 'CSS');
    await testRoute('/scripts.js', 200, 'JavaScript');
    await testRoute('/admin.html', 200, 'Painel Admin');

    // 2. Testar assets
    await testRoute('/assets/logo.jpg', 200, 'Logo');
    await testRoute('/assets/audi-1.jpg', 200, 'Imagem Audi 1');
    await testRoute('/assets/seat-1.jpg', 200, 'Imagem Seat 1');
    await testRoute('/assets/golf-1.jpg', 200, 'Imagem Golf 1');

    // 3. Testar conteúdo HTML principal
    await testContent('/', 'QWASH CARS', 'Título QWASH CARS');
    await testContent('/', 'YOU DRIVE, WE CARE', 'Tagline');
    await testContent('/', 'Lavagem Simples', 'Serviço Lavagem Simples');
    await testContent('/', 'Lavagem Premium', 'Serviço Lavagem Premium');
    await testContent('/', 'Lavagem de Estofos', 'Serviço Lavagem de Estofos');
    await testContent('/', 'Lavagem ao Domicílio', 'Serviço Lavagem ao Domicílio');
    await testContent('/', 'MARCAR AGORA', 'Botão Marcar Agora');
    await testContent('/', 'VER SERVIÇOS', 'Botão Ver Serviços');
    await testContent('/', 'OS NOSSOS TRABALHOS', 'Seção Galeria');
    await testContent('/', 'Audi A5', 'Projeto Audi A5');
    await testContent('/', 'SEAT Ateca', 'Projeto SEAT Ateca');
    await testContent('/', 'VW Golf', 'Projeto VW Golf');
    await testContent('/', 'Como agendar', 'Seção Processo');
    await testContent('/', 'MARCAÇÃO ONLINE', 'Seção Marcação');
    await testContent('/', 'diogopinto2800@gmail.com', 'Email de contato');
    await testContent('/', 'Albufeira', 'Localização');
    await testContent('/', 'Qwash Cars. Todos os direitos', 'Footer');

    // 4. Testar elementos do formulário
    await testContent('/', 'id="name"', 'Campo Nome');
    await testContent('/', 'id="email"', 'Campo Email');
    await testContent('/', 'id="phone"', 'Campo Telefone');
    await testContent('/', 'id="vehicle"', 'Campo Veículo');
    await testContent('/', 'id="date"', 'Campo Data');
    await testContent('/', 'id="time"', 'Campo Horário');
    await testContent('/', 'id="service"', 'Campo Serviço');
    await testContent('/', 'id="message"', 'Campo Mensagem');
    await testContent('/', 'CONFIRMAR MARCAÇÃO', 'Botão Submit');

    // 5. Testar elementos interativos (IDs e classes)
    await testContent('/', 'particleCanvas', 'Canvas de partículas');
    await testContent('/', 'marqueeTrack', 'Marquee depoimentos');
    await testContent('/', 'projectModal', 'Modal de projetos');
    await testContent('/', 'bookingForm', 'Formulário de booking');
    await testContent('/', 'langBtn', 'Botão de idioma');

    // 6. Testar CSS - verificar animações suavizadas
    await testContent('/styles.css', 'translateY(0)', 'Animação sem translateY nos cards de serviço');
    await testContent('/styles.css', 'cubic-bezier(0.25, 0.8, 0.25, 1)', 'Easing suave');
    await testContent('/styles.css', 'orbFloat', 'Animação orb suavizada');

    // 7. Testar JS - verificar funções principais
    await testContent('/scripts.js', 'initLenis', 'Inicialização Lenis');
    await testContent('/scripts.js', 'initGSAP', 'Inicialização GSAP');
    await testContent('/scripts.js', 'initServiceSelection', 'Seleção de serviço');
    await testContent('/scripts.js', 'initProjectModal', 'Modal de projetos');
    await testContent('/scripts.js', 'initMagneticButtons', 'Botões magnéticos');
    await testContent('/scripts.js', 'initBookingForm', 'Formulário de booking');

    // 8. Testar API
    await testRoute('/api/admin/bookings', 200, 'API bookings');

    console.log('\n=== RESULTADOS ===');
    console.log(`Total: ${results.total}`);
    console.log(`Passaram: ${results.passed}`);
    console.log(`Falharam: ${results.failed}`);

    if (results.errors.length > 0) {
        console.log('\nErros:');
        results.errors.forEach(err => console.log(`  - ${err}`));
    }

    return results;
}

// Executar 300 vezes
async function runTests(times = 300) {
    console.log(`\n=== EXECUTANDO ${times} VEZES ===\n`);

    const allResults = [];

    for (let i = 1; i <= times; i++) {
        console.log(`\n--- Iteração ${i}/${times} ---`);
        const result = await testSite();
        allResults.push(result);

        if (result.failed > 0) {
            console.log(`\n⚠ Iteração ${i} teve ${result.failed} falhas!`);
        } else {
            console.log(`\n✓ Iteração ${i} passou com sucesso!`);
        }

        // Pequeno delay entre iterações
        if (i < times) {
            await new Promise(r => setTimeout(r, 100));
        }
    }

    // Resumo final
    const totalTests = allResults.reduce((sum, r) => sum + r.total, 0);
    const totalPassed = allResults.reduce((sum, r) => sum + r.passed, 0);
    const totalFailed = allResults.reduce((sum, r) => sum + r.failed, 0);

    console.log('\n\n=== RESUMO FINAL APÓS 300 TESTES ===');
    console.log(`Total de testes: ${totalTests}`);
    console.log(`Total passou: ${totalPassed}`);
    console.log(`Total falhou: ${totalFailed}`);
    console.log(`Taxa de sucesso: ${((totalPassed / totalTests) * 100).toFixed(2)}%`);

    // Verificar falhas persistentes
    const persistentErrors = {};
    allResults.forEach(r => {
        r.errors.forEach(e => {
            persistentErrors[e] = (persistentErrors[e] || 0) + 1;
        });
    });

    console.log('\nErros persistentes:');
    Object.entries(persistentErrors)
        .filter(([_, count]) => count > times * 0.1) // Mais de 10% das vezes
        .sort((a, b) => b[1] - a[1])
        .forEach(([error, count]) => {
            console.log(`  - ${error} (${count}/${times} vezes)`);
        });

    return allResults;
}

runTests(300).catch(console.error);