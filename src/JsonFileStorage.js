import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export class JsonFileStorage {
  constructor(filePath) {
    this.filePath = filePath;
    this.pendingChange = Promise.resolve();
  }

  async readAll() {
    try {
      const records = JSON.parse(await readFile(this.filePath, 'utf8'));
      if (!Array.isArray(records)) {
        throw new Error('Expected an array in the data file');
      }
      return records;
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
      await mkdir(dirname(this.filePath), { recursive: true });
      try {
        // Create an empty file on first use. The wx flag protects a file created by another request.
        await writeFile(this.filePath, '[]\n', { flag: 'wx' });
        return [];
      } catch (creationError) {
        if (creationError.code !== 'EEXIST') {
          throw creationError;
        }
        return this.readAll();
      }
    }
  }

  async writeAll(records) {
    const temporaryPath = this.filePath + '.tmp';
    // Replace the data file only after the new JSON has been fully written.
    await writeFile(temporaryPath, JSON.stringify(records, null, 2) + '\n');
    await rename(temporaryPath, this.filePath);
  }

  // Queue read-modify-write operations so simultaneous requests cannot lose changes.
  changeRecords(change) {
    const operation = this.pendingChange.then(async () => {
      const records = await this.readAll();
      const result = change(records);
      await this.writeAll(records);
      return result;
    });
    // The caller receives the error, but later changes can still run.
    this.pendingChange = operation.catch(() => {});
    return operation;
  }
}
