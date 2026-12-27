import { RequestError } from './JsonHttp.js';

export function validateProduct(body, partial = false) {
  const product = {};
  const errors = [];

  // Copy only supported fields so clients cannot set the ID or timestamps.
  for (const field of ['name', 'category', 'price', 'inStock']) {
    if (!Object.hasOwn(body, field)) {
      // PATCH can omit any field. POST and PUT can omit only inStock.
      if (!partial && field !== 'inStock') {
        errors.push(field + ' is required');
      }
      continue;
    }

    const value = body[field];
    if (field === 'price') {
      if (!Number.isFinite(value) || value < 0) {
        errors.push('price must be a non-negative number');
      }
    } else if (field === 'inStock') {
      if (typeof value !== 'boolean') {
        errors.push('inStock must be a boolean');
      }
    } else if (typeof value !== 'string') {
      errors.push(field + ' must be a string');
    }
    product[field] = value;
  }

  // Send all validation errors together so the client can fix them in one attempt.
  if (errors.length > 0) {
    throw new RequestError(400, 'Validation failed', errors);
  }
  return product;
}
