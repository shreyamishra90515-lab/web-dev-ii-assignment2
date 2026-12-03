const http = require('http');
const { Readable } = require('stream');
const app = require('./app');

// In-memory request invocation without opening TCP sockets
function request({ method = 'GET', url = '/', body = null }) {
  return new Promise((resolve) => {
    let req;
    if (body !== null && typeof body !== 'undefined') {
      const payload = typeof body === 'string' ? body : JSON.stringify(body);
      req = Readable.from([payload]);
      req.headers = {
        'content-type': 'application/json',
        'transfer-encoding': 'chunked',
        host: 'localhost:3000'
      };
    } else {
      req = Readable.from([]);
      req.headers = {
        host: 'localhost:3000'
      };
    }

    req.method = method;
    req.url = url;

    const res = new http.ServerResponse(req);
    const chunks = [];

    res.write = (chunk) => {
      chunks.push(Buffer.from(chunk));
      return true;
    };

    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString();
      let parsed = raw;
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        // Leave as string if not JSON
      }
      resolve({
        status: res.statusCode,
        headers: res.getHeaders(),
        body: parsed
      });
    };

    app(req, res);
  });
}

async function runTests() {
  console.log('====================================================');
  console.log(' Lab Assignment 2 - Student Management API Test Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(title, fn) {
    try {
      await fn();
      console.log(`[PASS] ${title}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${title} -> ${err.message}`);
      failed++;
    }
  }

  // 1. GET /students
  await test('GET /students -> Returns 200 OK with initial student list', async () => {
    const res = await request({ method: 'GET', url: '/students' });
    if (res.status !== 200) throw new Error(`Expected status 200, got ${res.status}`);
    if (!Array.isArray(res.body)) throw new Error('Response body must be an array');
    if (res.body.length !== 3) throw new Error(`Expected 3 initial students, got ${res.body.length}`);
    if (res.body[0].name !== 'Rahul' || res.body[0].course !== 'BCA') {
      throw new Error('Initial student record mismatch');
    }
  });

  // 2. GET /students/:id (Valid ID)
  await test('GET /students/2 -> Returns 200 OK with Priya\'s record', async () => {
    const res = await request({ method: 'GET', url: '/students/2' });
    if (res.status !== 200) throw new Error(`Expected status 200, got ${res.status}`);
    if (res.body.id !== 2 || res.body.name !== 'Priya' || res.body.course !== 'BTech') {
      throw new Error(`Record mismatch: ${JSON.stringify(res.body)}`);
    }
  });

  // 3. GET /students/:id (Non-existent ID)
  await test('GET /students/999 -> Returns 404 Not Found', async () => {
    const res = await request({ method: 'GET', url: '/students/999' });
    if (res.status !== 404) throw new Error(`Expected status 404, got ${res.status}`);
    if (!res.body || !res.body.message) throw new Error('Expected 404 message object');
  });

  // 4. GET /students/:id (Invalid ID format)
  await test('GET /students/invalid-id -> Returns 400 Bad Request', async () => {
    const res = await request({ method: 'GET', url: '/students/invalid-id' });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
    if (!res.body || !res.body.message) throw new Error('Expected 400 error message');
  });

  // 5. POST /students (Valid Data)
  let createdId;
  await test('POST /students -> Returns 201 Created and adds new student', async () => {
    const res = await request({
      method: 'POST',
      url: '/students',
      body: { name: 'Karan', course: 'MCA' }
    });
    if (res.status !== 201) throw new Error(`Expected status 201, got ${res.status}`);
    if (!res.body.student || res.body.student.name !== 'Karan' || res.body.student.course !== 'MCA') {
      throw new Error(`Failed to create student: ${JSON.stringify(res.body)}`);
    }
    if (typeof res.body.student.id !== 'number') {
      throw new Error('Created student must have numeric id');
    }
    createdId = res.body.student.id;
  });

  // 6. POST /students (Missing fields -> 400 Bad Request)
  await test('POST /students (missing course) -> Returns 400 Bad Request', async () => {
    const res = await request({
      method: 'POST',
      url: '/students',
      body: { name: 'Incomplete Student' }
    });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
    if (!res.body.message) throw new Error('Expected error message');
  });

  // 7. POST /students (Empty strings -> 400 Bad Request)
  await test('POST /students (empty strings) -> Returns 400 Bad Request', async () => {
    const res = await request({
      method: 'POST',
      url: '/students',
      body: { name: '   ', course: '' }
    });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
  });

  // 8. PUT /students/:id (Valid update)
  await test(`PUT /students/${createdId} -> Returns 200 OK with updated record`, async () => {
    const res = await request({
      method: 'PUT',
      url: `/students/${createdId}`,
      body: { course: 'MTech' }
    });
    if (res.status !== 200) throw new Error(`Expected status 200, got ${res.status}`);
    if (res.body.student.course !== 'MTech' || res.body.student.name !== 'Karan') {
      throw new Error(`Update failed: ${JSON.stringify(res.body)}`);
    }
  });

  // 9. PUT /students/:id (Non-existent ID -> 404 Not Found)
  await test('PUT /students/999 -> Returns 404 Not Found', async () => {
    const res = await request({
      method: 'PUT',
      url: '/students/999',
      body: { name: 'Does Not Exist' }
    });
    if (res.status !== 404) throw new Error(`Expected status 404, got ${res.status}`);
  });

  // 10. PUT /students/:id (Empty update body -> 400 Bad Request)
  await test(`PUT /students/${createdId} (empty body) -> Returns 400 Bad Request`, async () => {
    const res = await request({
      method: 'PUT',
      url: `/students/${createdId}`,
      body: {}
    });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
  });

  // 11. DELETE /students/:id (Valid ID)
  await test(`DELETE /students/${createdId} -> Returns 200 OK and removes student`, async () => {
    const res = await request({
      method: 'DELETE',
      url: `/students/${createdId}`
    });
    if (res.status !== 200) throw new Error(`Expected status 200, got ${res.status}`);
    if (!res.body.student || res.body.student.id !== createdId) {
      throw new Error(`Failed to delete student: ${JSON.stringify(res.body)}`);
    }

    // Verify student is actually deleted
    const verifyRes = await request({ method: 'GET', url: `/students/${createdId}` });
    if (verifyRes.status !== 404) {
      throw new Error(`Student should no longer exist, but got status ${verifyRes.status}`);
    }
  });

  // 12. DELETE /students/:id (Non-existent ID -> 404 Not Found)
  await test('DELETE /students/999 -> Returns 404 Not Found', async () => {
    const res = await request({
      method: 'DELETE',
      url: '/students/999'
    });
    if (res.status !== 404) throw new Error(`Expected status 404, got ${res.status}`);
  });

  // 13. Undefined route -> 404 Route Not Found
  await test('GET /unknown-endpoint -> Returns 404 Route Not Found', async () => {
    const res = await request({
      method: 'GET',
      url: '/unknown-endpoint'
    });
    if (res.status !== 404) throw new Error(`Expected status 404, got ${res.status}`);
    if (res.body.message !== 'Route not found') {
      throw new Error(`Expected "Route not found", got: ${JSON.stringify(res.body)}`);
    }
  });

  console.log('\n----------------------------------------------------');
  console.log(` Summary: ${passed} Passed, ${failed} Failed out of ${passed + failed} Tests`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
