
import express from 'express';
import cors from 'cors';
import { Todo } from './types';
import { z } from 'zod';

const app: express.Express = express();
app.use(cors());
app.use(express.json());

// In-memory mock database
let todos: Todo[] = [];

// GET /api/todos - List all todos
app.get('/api/todos', (req, res) => {
    let result = [...todos];

    // Filtering by completed status
    if (req.query.completed !== undefined) {
        const completed = req.query.completed === 'true';
        result = result.filter(todo => todo.completed === completed);
    }

    // Searching by title
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
        const keyword = req.query.search.trim().toLowerCase();
        result = result.filter(todo => todo.title.toLowerCase().includes(keyword));
    }

    // Pagination
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginated = result.slice(start, end);

    res.json({
        total: result.length,
        page,
        limit,
        todos: paginated
    });
});

// Zod schema for todo creation
const createTodoSchema = z.object({
    title: z.string().min(1, 'Title must be a non-empty string'),
});

// POST /api/todos - Create a new todo
app.post('/api/todos', (req, res) => {
    const parseResult = createTodoSchema.safeParse(req.body);
    if (!parseResult.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parseResult.error.issues.map(e => ({
                path: e.path.map(String),
                message: e.message,
                code: e.code
            }))
        });
    }
    const { title } = parseResult.data;
    const newTodo: Todo = {
        id: Math.random().toString(36).substr(2, 9),
        title: title.trim(),
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    todos.push(newTodo);
    res.status(201).json(newTodo);
});

// Zod schema for todo update
const updateTodoSchema = z.object({
    title: z.string().min(1, 'Title must be a non-empty string').optional(),
    completed: z.boolean().optional(),
});

// PUT /api/todos/:id - Update a todo
app.put('/api/todos/:id', (req, res) => {
    const { id } = req.params;
    const parseResult = updateTodoSchema.safeParse(req.body);
    if (!parseResult.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parseResult.error.issues.map(e => ({
                path: e.path.map(String),
                message: e.message,
                code: e.code
            }))
        });
    }
    const { title, completed } = parseResult.data;
    const todo = todos.find(t => t.id === id);
    if (!todo) return res.status(404).json({ error: 'Todo not found.' });
    if (title !== undefined) todo.title = title.trim();
    if (completed !== undefined) todo.completed = completed;
    todo.updatedAt = new Date();
    res.json(todo);
});

// DELETE /api/todos/:id - Delete a todo
app.delete('/api/todos/:id', (req, res) => {
    const { id } = req.params;
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found.' });
    const deleted = todos.splice(index, 1);
    res.json(deleted[0]);
});


export default app;
