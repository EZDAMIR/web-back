import { createServer } from 'node:http';
import { RequestError, sendJson } from './JsonHttp.js';
import { routeRequest } from './RequestRouter.js';

const server = createServer(async (request, response) => {
  const startedAt = Date.now();
  // Log the final status and elapsed time after the response has been sent.
  response.on('finish', () => {
    const timestamp = new Date(startedAt).toISOString();
    const duration = Date.now() - startedAt;
    console.log(`[${timestamp}] ${request.method} ${request.url} ${response.statusCode} - ${duration}ms`);
  });

  try {
    // Node provides a relative request URL, so URL parsing needs a base.
    const url = new URL(request.url, 'http://localhost');
    await routeRequest(request, response, url);
  } catch (error) {
    // Return expected request errors to the client and keep unexpected details in the server log.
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
