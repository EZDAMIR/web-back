import { randomUUID } from 'node:crypto';
import { RequestError, readJsonObject, sendJson } from './JsonHttp.js';

function findRecord(records, id) {
  const record = records.find(record => record.id === id);
  if (!record) {
    throw new RequestError(404, 'Record not found');
  }
  return record;
}

export class RecordHandlers {
  constructor(storage, resourcePath, filterField, validate) {
    this.storage = storage;
    this.resourcePath = resourcePath;
    this.filterField = filterField;
    this.validate = validate;
  }

  async listRecords(response, searchParameters) {
    let records = await this.storage.readAll();
    const filter = searchParameters.get(this.filterField);
    if (filter !== null) {
      const value = filter.toLowerCase();
      records = records.filter(record => record[this.filterField]?.toLowerCase() === value);
    }
    sendJson(response, 200, { count: records.length, data: records });
  }

  async getRecord(response, id) {
    const records = await this.storage.readAll();
    sendJson(response, 200, { data: findRecord(records, id) });
  }

  async createRecord(request, response) {
    const fields = this.validate(await readJsonObject(request));
    const timestamp = new Date().toISOString();
    const record = { id: randomUUID(), ...fields, createdAt: timestamp, updatedAt: timestamp };
    await this.storage.changeRecords(records => records.push(record));
    response.setHeader('Location', this.resourcePath + '/' + record.id);
    sendJson(response, 201, { data: record });
  }

  async updateRecord(request, response, id) {
    // A missing record takes precedence over an invalid body.
    findRecord(await this.storage.readAll(), id);
    const partial = request.method === 'PATCH';
    const fields = this.validate(await readJsonObject(request), partial);

    const updated = await this.storage.changeRecords(records => {
      const current = findRecord(records, id);
      const base = partial ? current : { id, createdAt: current.createdAt };
      const replacement = { ...base, ...fields, updatedAt: new Date().toISOString() };
      records[records.indexOf(current)] = replacement;
      return replacement;
    });
    sendJson(response, 200, { data: updated });
  }

  async deleteRecord(response, id) {
    await this.storage.changeRecords(records => {
      const record = findRecord(records, id);
      records.splice(records.indexOf(record), 1);
    });
    sendJson(response, 204);
  }
}
