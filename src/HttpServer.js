import { createServer } from 'node:http';
import { RequestError, sendJson } from './JsonHttp.js';
import { routeRequest } from './RequestRouter.js';

const server = createServer(async (request, response) => {
  const startedAt = Date.now();
  response.on('finish', () => {
    const timestamp = new Date(startedAt).toISOString();
    const duration = Date.now() - startedAt;
    console.log(`[${timestamp}] ${request.method} ${request.url} ${response.statusCode} - ${duration}ms`);
  });

  try {
    const url = new URL(request.url, 'http://localhost');
    await routeRequest(request, response, url);
  } catch (error) {
    if (error instanceof RequestError) {
      const { status, message, details } = error;
      sendJson(response, status, { error: { status, message, details } });
    } else {
      console.error(error);
      sendJson(response, 500, { error: { status: 500, message: 'Internal server error' } });
    }
  }
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Server running at http://localhost:${server.address().port}`);
});
