

import request from 'supertest';
import app from '../src/index';

let createdId: string;

describe('ToDoList API', () => {
    it('GET /api/todos should return todos with pagination', async () => {
        const res = await request(app).get('/api/todos?page=1&limit=5');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('todos');
        expect(Array.isArray(res.body.todos)).toBe(true);
    });

    it('POST /api/todos should create a new todo', async () => {
        const res = await request(app)
            .post('/api/todos')
            .send({ title: 'Test Todo' });
        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('Test Todo');
        createdId = res.body.id;
    });

    it('POST /api/todos should fail with invalid input', async () => {
        const res = await request(app)
            .post('/api/todos')
            .send({ title: '' });
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('error');
    });

    it('PUT /api/todos/:id should update a todo', async () => {
        const res = await request(app)
            .put(`/api/todos/${createdId}`)
            .send({ title: 'Updated Todo', completed: true });
        expect(res.statusCode).toBe(200);
        expect(res.body.title).toBe('Updated Todo');
        expect(res.body.completed).toBe(true);
    });

    it('PUT /api/todos/:id should fail with invalid input', async () => {
        const res = await request(app)
            .put(`/api/todos/${createdId}`)
            .send({ title: '' });
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('error');
    });

    it('PUT /api/todos/:id should fail for non-existent todo', async () => {
        const res = await request(app)
            .put('/api/todos/nonexistentid')
            .send({ title: 'Should Fail' });
        expect(res.statusCode).toBe(404);
        expect(res.body).toHaveProperty('error');
    });

    it('DELETE /api/todos/:id should delete a todo', async () => {
        const res = await request(app)
            .delete(`/api/todos/${createdId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('id');
        expect(res.body.id).toBe(createdId);
    });

    it('DELETE /api/todos/:id should fail for non-existent todo', async () => {
        const res = await request(app)
            .delete('/api/todos/nonexistentid');
        expect(res.statusCode).toBe(404);
        expect(res.body).toHaveProperty('error');
    });

    it('GET /api/todos should filter by completed status', async () => {
        // Create a completed todo
        await request(app).post('/api/todos').send({ title: 'Completed Todo' });
        const todosRes = await request(app).get('/api/todos?completed=false');
        expect(todosRes.statusCode).toBe(200);
        expect(todosRes.body).toHaveProperty('todos');
    });

    it('GET /api/todos should search todos by title', async () => {
        const todosRes = await request(app).get('/api/todos?search=Completed');
        expect(todosRes.statusCode).toBe(200);
        expect(todosRes.body).toHaveProperty('todos');
    });
});
