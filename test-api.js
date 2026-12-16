// Qwash Cars - Comprehensive API Testing Script
const http = require('http');

const results = { passed: 0, failed: 0 };

function makeRequest(method, path, body) {
    return new Promise((resolve) => {
        const data = body ? JSON.stringify(body) : null;
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}
        };

        const req = http.request(options, (res) => {
            let response = '';
            res.on('data', (chunk) => response += chunk);
            res.on('end', () => {
                resolve({ status: res.statusCode, body: response });
            });
        });

        req.on('error', (err) => {
            resolve({ status: 0, body: err.message });
        });

        req.setTimeout(10000, () => {
            req.destroy();
            resolve({ status: -1, body: 'Timeout' });
        });

        if (data) req.write(data);
        req.end();
    });
}

async function test(name, method, path, body, expectedStatus, expectedBodyPart) {
    const result = await makeRequest(method, path, body);
    const statusOk = result.status === expectedStatus;
    const bodyOk = !expectedBodyPart || result.body.includes(expectedBodyPart);

    if (statusOk && bodyOk) {
        results.passed++;
        console.log(`✅ ${name} - Status ${result.status}`);
    } else {
        results.failed++;
        console.log(`❌ ${name} - Expected status ${expectedStatus}, got ${result.status}. Body: ${result.body.substring(0, 150)}`);
    }
}

async function run() {
    console.log('🧪 Qwash Cars API Tests Starting...\n');

    // Test 1: Successful booking
    await test('POST /api/bookings - Complete valid data',
        'POST', '/api/bookings',
        { name: 'Test User', email: 'test@test.com', phone: '912345678', vehicle: 'Test Car', date: '2026-12-30', time: '14:00', service: 'premium', message: 'Test' },
        200, 'success');

    // Test 2: Missing required fields
    await test('POST /api/bookings - Missing fields',
        'POST', '/api/bookings',
        { name: 'Test', email: 'test@test.com' },
        400, 'error');

    // Test 3: Empty body
    await test('POST /api/bookings - Empty body',
        'POST', '/api/bookings',
        {},
        400, 'error');

    // Test 4: Review with rating
    await test('POST /api/review - Valid review',
        'POST', '/api/review',
        { rating: 5, message: 'Great service!' },
        200, 'success');

    // Test 5: Review without rating
    await test('POST /api/review - Missing rating',
        'POST', '/api/review',
        { message: 'No rating provided' },
        400, 'error');

    // Test 6: Review with no body
    await test('POST /api/review - Empty body',
        'POST', '/api/review',
        {},
        400, 'error');

    // Test 7: Admin bookings GET
    await test('GET /api/admin/bookings - List all bookings',
        'GET', '/api/admin/bookings', null,
        200, 'bookings');

    // Test 8: Invalid status update
    await test('POST /api/admin/bookings/:id/status - Invalid status value',
        'POST', '/api/admin/bookings/999999/status',
        { status: 'invalid_status' },
        400, 'error');

    // Test 9: Non-existent booking status update
    await test('POST /api/admin/bookings/:id/status - Non-existent booking',
        'POST', '/api/admin/bookings/999999/status',
        { status: 'aceite' },
        404, 'error');

    // Test 10: Valid status update to rejeitado
    await test('POST /api/admin/bookings/:id/status - Valid status update',
        'POST', '/api/admin/bookings/1797442557314/status',
        { status: 'recusado', note: 'Cliente não compareceu' },
        200, 'success');

    console.log(`\n📊 Results: ${results.passed} passed, ${results.failed} failed out of ${results.passed + results.failed}\n`);
    console.log(results.failed === 0 ? '✅ ALL TESTS PASSED!' : '❌ SOME TESTS FAILED!');
    process.exit(results.failed > 0 ? 1 : 0);
}

run();