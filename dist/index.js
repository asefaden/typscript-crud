"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const db_1 = require("./db");
const path_1 = __importDefault(require("path")); // 👈 ይህንን መስመር ከላይ ይጨምሩ
const app = (0, express_1.default)();
app.use(express_1.default.json());
// This will now look for static files in the 'dist/public' folder
app.use(express_1.default.static(path_1.default.join(process.cwd(), 'dist', 'public')));
const PORT = process.env.PORT || 3000;
// 1. CREATE: Add a new user
app.post('/users', async (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) {
        res.status(400).json({ message: 'Name and email are required' });
        return;
    }
    try {
        const [result] = await db_1.pool.query('INSERT INTO users (name, email) VALUES (?, ?)', [name, email]);
        res.status(201).json({ id: result.insertId, name, email });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// 2. READ ALL: Fetch all users
app.get('/users', async (_req, res) => {
    try {
        const [rows] = await db_1.pool.query('SELECT * FROM users');
        res.json(rows);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// 3. READ BY ID: Fetch a single user
app.get('/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db_1.pool.query('SELECT * FROM users WHERE id = ?', [id]);
        if (rows.length === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json(rows[0]);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// 4. UPDATE: Modify user info
app.put('/users/:id', async (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;
    if (!name || !email) {
        res.status(400).json({ message: 'Name and email are required' });
        return;
    }
    try {
        const [result] = await db_1.pool.query('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, id]);
        if (result.affectedRows === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json({ message: 'User updated successfully' });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// 5. DELETE: Remove user
app.delete('/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db_1.pool.query('DELETE FROM users WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json({ message: 'User deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Start server engine
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
