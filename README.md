# Assignment 1 — Node.js JSON API

Damir Shuitinov · SE-2532

Student ID last digit pending confirmation. The default is variant 0 (Tasks).
Set `STUDENT_ID_LAST_DIGIT` to the matching digit to serve one resource at a time.

## Run with Node.js 22 or newer

```sh
npm install
npm start
# For automatic restarts during development
npm run dev
```

For example, run `STUDENT_ID_LAST_DIGIT=1 npm start` for Books.
The default port is 3000. Set PORT to change it.
Import the matching collection from postman/ and run it in order.
POST stores the new ID for subsequent requests. For curl, set
`base=http://localhost:3000` and set `id` to the value of data.id returned by POST.

| Endpoint | Example for Tasks |
|---|---|
| GET / | `curl "$base/"` |
| GET /api/tasks?status=TODO | `curl -X GET "$base/api/tasks?status=TODO"` |
| POST /api/tasks | `curl -X POST "$base/api/tasks" --json '{"title": "Submit", "status": "in-progress"}'` |
| GET /api/tasks/:id | `curl -X GET "$base/api/tasks/$id"` |
| PUT /api/tasks/:id | `curl -X PUT "$base/api/tasks/$id" --json '{"title": "Example", "status": "in-progress"}'` |
| PATCH /api/tasks/:id | `curl -X PATCH "$base/api/tasks/$id" --json '{"title": "Updated"}'` |
| DELETE /api/tasks/:id | `curl -X DELETE "$base/api/tasks/$id"` |

| Digit / variant | Path | Filter | Example POST body |
|---|---|---|---|
| 0 | /api/tasks | status | `{"title": "Submit", "status": "in-progress"}` |
| 1 | /api/books | author | `{"title": "Hamlet", "author": "Shakespeare"}` |
| 2 | /api/movies | genre | `{"title": "Coco", "genre": "Animation"}` |
| 3 | /api/recipes | difficulty | `{"name": "Cake", "difficulty": "medium"}` |
| 4 | /api/products | category | `{"name": "Milk", "category": "Dairy", "price": 5}` |
| 5 | /api/events | city | `{"title": "Exhibition", "city": "Aktau", "date": "2027-01-05"}` |
| 6 | /api/courses | level | `{"title": "Music", "level": "intermediate"}` |
| 7 | /api/songs | artist | `{"title": "Heroes", "artist": "Bowie"}` |
| 8 | /api/contacts | group | `{"name": "Max", "group": "friends", "email": "Max@example.org"}` |
| 9 | /api/expenses | category | `{"description": "Rent", "category": "Housing", "amount": 14}` |

## AI usage

OpenAI Codex read the assignment, implemented the API, generated sample data and Postman requests, wrote documentation and ran checks.
