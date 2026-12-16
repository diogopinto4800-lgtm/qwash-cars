const http = require('http');
const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/admin/bookings',
  method: 'DELETE'
}, (res) => {
  res.on('data', (d) => process.stdout.write(d));
});
req.on('error', (e) => console.error(e));
req.end();
