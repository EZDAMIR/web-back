export class RequestError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function readJsonObject(request) {
  request.setEncoding('utf8');
  let text = '';
  // The HTTP body arrives as a stream, so collect every chunk before parsing it.
  for await (const chunk of request) {
    text += chunk;
  }

  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new RequestError(400, 'Invalid JSON');
  }

  // Product fields must come from a JSON object.
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new RequestError(400, 'Expected a JSON object');
  }
  return body;
}

export function sendJson(response, status, body) {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.statusCode = status;
  response.end(JSON.stringify(body));
}
