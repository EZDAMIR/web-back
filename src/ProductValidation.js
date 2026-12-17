import { RequestError } from './JsonHttp.js';

export function validateProduct(body, partial = false) {
  const product = {};
  const errors = [];

  for (const field of ['name', 'category', 'price', 'inStock']) {
    if (!Object.hasOwn(body, field)) {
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

  if (errors.length > 0) {
    throw new RequestError(400, 'Validation failed', errors);
  }
  return product;
}
