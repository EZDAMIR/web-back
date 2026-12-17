# Assignment 1 — Node.js JSON API

Damir Shuitinov · SE-2532

Student ID last digit **4** · Variant **4 — Products**

## Run with Node.js 22 or newer

```sh
npm install
npm start
# For automatic restarts during development
npm run dev
```

The default port is 3000. Set PORT to change it.
Import the matching collection from postman/ and run it in order.
POST stores the new ID for subsequent requests. For curl, set
`base=http://localhost:3000` and set `id` to the value of data.id returned by POST.

| Endpoint | Example for Products |
|---|---|
| GET / | `curl "$base/"` |
| GET /api/products?category=STATIONERY | `curl -X GET "$base/api/products?category=STATIONERY"` |
| POST /api/products | `curl -X POST "$base/api/products" --json '{"name":"Notebook","category":"Stationery","price":500,"inStock":true}'` |
| GET /api/products/:id | `curl -X GET "$base/api/products/$id"` |
| PUT /api/products/:id | `curl -X PUT "$base/api/products/$id" --json '{"name":"Notebook","category":"Stationery","price":450}'` |
| PATCH /api/products/:id | `curl -X PATCH "$base/api/products/$id" --json '{"inStock":false}'` |
| DELETE /api/products/:id | `curl -X DELETE "$base/api/products/$id"` |

POST and PUT require name and category (strings) and price (a number greater than or equal to zero). The optional inStock field must be boolean. PUT removes omitted optional fields. PATCH preserves them. Category filtering uses a case-insensitive exact match.