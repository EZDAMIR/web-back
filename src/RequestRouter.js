import { join } from 'node:path';
import { JsonFileStorage } from './JsonFileStorage.js';
import { RequestError, sendJson } from './JsonHttp.js';
import { RecordHandlers } from './RecordHandlers.js';
import { validateProduct } from './ProductValidation.js';

const variant = 4;
const resource = 'products';
const filterField = 'category';

const collectionPath = '/api/' + resource;
const itemPath = collectionPath + '/:id';
// Resolve the data file relative to this module so the path works from any working directory.
const storage = new JsonFileStorage(join(import.meta.dirname, '..', 'data', resource + '.json'));
const handlers = new RecordHandlers(storage, collectionPath, filterField, validateProduct);

function showInformation(response) {
  sendJson(response, 200, {
    data: {
      fullName: 'Damir Shuitinov',
      group: 'SE-2532',
      variant,
      resource,
      endpoints: [
        'GET /',
        'GET ' + collectionPath + '?' + filterField + '=<value>',
        'POST ' + collectionPath,
        'GET ' + itemPath,
        'PUT ' + itemPath,
        'PATCH ' + itemPath,
        'DELETE ' + itemPath
      ]
    }
  });
}

export async function routeRequest(request, response, url) {
  const path = url.pathname;
  let routes;
  if (path === '/') {
    routes = { GET: () => showInformation(response) };
  } else if (path === collectionPath) {
    routes = {
      GET: () => handlers.listRecords(response, url.searchParams),
      POST: () => handlers.createRecord(request, response)
    };
  } else {
    // An item URL must have exactly one path segment after the collection path.
    const id = path.slice(collectionPath.length + 1);
    if (!path.startsWith(collectionPath + '/') || !id || id.includes('/')) {
      throw new RequestError(404, 'Route not found');
    }
    routes = {
      GET: () => handlers.getRecord(response, id),
      PUT: () => handlers.updateRecord(request, response, id),
      PATCH: () => handlers.updateRecord(request, response, id),
      DELETE: () => handlers.deleteRecord(response, id)
    };
  }

  // For a recognized path, report which methods the client can use.
  if (!Object.hasOwn(routes, request.method)) {
    response.setHeader('Allow', Object.keys(routes).join(', '));
    throw new RequestError(405, 'Method not allowed');
  }
  await routes[request.method]();
}
