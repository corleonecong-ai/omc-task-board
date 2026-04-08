# omc-task-board

A minimal task board built with Next.js 16, TypeScript, and Tailwind CSS.

**Live:** https://omc-task-board.vercel.app

## Features

- Create, edit, delete tasks
- Priority levels (high / medium / low)
- Due dates, tags, description
- Filter by status (Todo / Done)
- In-memory storage (resets on server restart)

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home page |
| `/tasks` | Task board |
| `/api/tasks` | GET (list), POST (create) |
| `/api/tasks/[id]` | PUT (update), DELETE (delete) |

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Stack

- [Next.js 16](https://nextjs.org) App Router
- TypeScript
- Tailwind CSS v4
- Deployed on [Vercel](https://vercel.com)
