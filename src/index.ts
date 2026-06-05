import express, { Request, Response } from 'express';
import { pool } from './db';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import path from 'path'; // 👈 ይህንን መስመር ከላይ ይጨምሩ

const app = express();
app.use(express.json());

// 👈 የድሮውን መስመር በዚህ ይተኩት (ይህ ሰርቨሩ ከየትኛውም ቦታ ቢነሳ ፎልደሩን በትክክል ያስገኝለታል)
app.use(express.static(path.join(__dirname, '../public')));

const PORT = process.env.PORT || 3000;


// User Data Type Definition
interface User extends RowDataPacket {
    id: number;
    name: string;
    email: string;
    created_at: Date;
}

// 1. CREATE: Add a new user
app.post('/users', async (req: Request, res: Response): Promise<void> => {
    const { name, email } = req.body;
    if (!name || !email) {
        res.status(400).json({ message: 'Name and email are required' });
        return;
    }

    try {
        const [result] = await pool.query<ResultSetHeader>(
            'INSERT INTO users (name, email) VALUES (?, ?)',
            [name, email]
        );
        res.status(201).json({ id: result.insertId, name, email });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// 2. READ ALL: Fetch all users
app.get('/users', async (_req: Request, res: Response): Promise<void> => {
    try {
        const [rows] = await pool.query<User[]>('SELECT * FROM users');
        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// 3. READ BY ID: Fetch a single user
app.get('/users/:id', async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query<User[]>('SELECT * FROM users WHERE id = ?', [id]);
        if (rows.length === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json(rows[0]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// 4. UPDATE: Modify user info
app.put('/users/:id', async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { name, email } = req.body;

    if (!name || !email) {
        res.status(400).json({ message: 'Name and email are required' });
        return;
    }

    try {
        const [result] = await pool.query<ResultSetHeader>(
            'UPDATE users SET name = ?, email = ? WHERE id = ?',
            [name, email, id]
        );
        if (result.affectedRows === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json({ message: 'User updated successfully' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// 5. DELETE: Remove user
app.delete('/users/:id', async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
        const [result] = await pool.query<ResultSetHeader>('DELETE FROM users WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json({ message: 'User deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Start server engine
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
