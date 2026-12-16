import { RequestError } from './JsonHttp.js';

export const variant = Number(process.env.STUDENT_ID_LAST_DIGIT ?? 0);

function string(value) {
  return typeof value === 'string';
}

function boolean(value) {
  return typeof value === 'boolean';
}

function positiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function date(value) {
  if (!string(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function yearSince(firstYear) {
  return value => Number.isInteger(value) && value >= firstYear && value <= new Date().getFullYear();
}

function oneOf(...choices) {
  return value => choices.includes(value);
}

const variants = [
  {
    resource: 'tasks', filterField: 'status', required: ['title', 'status'],
    fields: {
      title: value => string(value) && [...value].length >= 1 && [...value].length <= 100,
      description: string,
      status: oneOf('todo', 'in-progress', 'done'),
      dueDate: date
    }
  },
  {
    resource: 'books', filterField: 'author', required: ['title', 'author'],
    fields: { title: string, author: string, year: yearSince(1450), isRead: boolean }
  },
  {
    resource: 'movies', filterField: 'genre', required: ['title', 'genre'],
    fields: {
      title: string,
      genre: string,
      year: yearSince(1888),
      rating: value => Number.isFinite(value) && value >= 0 && value <= 10
    }
  },
  {
    resource: 'recipes', filterField: 'difficulty', required: ['name', 'difficulty'],
    fields: {
      name: string,
      cuisine: string,
      difficulty: oneOf('easy', 'medium', 'hard'),
      cookingTime: positiveInteger
    }
  },
  {
    resource: 'products', filterField: 'category', required: ['name', 'category', 'price'],
    fields: {
      name: string,
      category: string,
      price: value => Number.isFinite(value) && value >= 0,
      inStock: boolean
    }
  },
  {
    resource: 'events', filterField: 'city', required: ['title', 'city', 'date'],
    fields: { title: string, city: string, date, capacity: positiveInteger }
  },
  {
    resource: 'courses', filterField: 'level', required: ['title', 'level'],
    fields: {
      title: string,
      instructor: string,
      level: oneOf('beginner', 'intermediate', 'advanced'),
      credits: value => positiveInteger(value) && value <= 10
    }
  },
  {
    resource: 'songs', filterField: 'artist', required: ['title', 'artist'],
    fields: { title: string, artist: string, genre: string, durationSec: positiveInteger }
  },
  {
    resource: 'contacts', filterField: 'group', required: ['name', 'email'],
    fields: {
      name: string,
      email: value => string(value) && value.includes('@'),
      phone: string,
      group: oneOf('family', 'friends', 'work')
    }
  },
  {
    resource: 'expenses', filterField: 'category', required: ['description', 'amount', 'category'],
    fields: {
      description: string,
      amount: value => Number.isFinite(value) && value > 0,
      category: string,
      date
    }
  }
];

export const { resource, filterField, required, fields } = variants[variant];

export function validate(body, partial = false) {
  const result = {};
  const errors = [];
  for (const [name, isValid] of Object.entries(fields)) {
    if (!Object.hasOwn(body, name)) {
      if (!partial && required.includes(name)) {
        errors.push(name + ' is required');
      }
    } else if (!isValid(body[name])) {
      errors.push(name + ' has an invalid value');
    } else {
      result[name] = body[name];
    }
  }
  if (errors.length > 0) {
    throw new RequestError(400, 'Validation failed', errors);
  }
  return result;
}
