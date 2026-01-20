import express from 'express';
import ConnectDB from "./db.js";
import User from "./User.js";
import cors from 'cors';

const app = express();
const port = 5000;

ConnectDB();

app.use(express.json());

app.use(cors())

app.get('/', (req, res) => {
    res.send('Welcome to Mongo DB Users API');
});


app.get('/users', async (req, res) => {
    try {
        const users = await User.find({});
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Error fetching users", error: error.message });
    }
});
app.get('/users/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findById(id);

        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: `User with ID ${id} not found.` });
        }
    } catch (error) {
        if (error.name === 'CastError') {
             return res.status(400).json({ message: "Invalid User ID format." });
        }
        res.status(500).json({ message: "Error fetching user", error: error.message });
    }
});

app.post('/users', async (req, res) => {
    const newUser = req.body;

    if (!newUser.name || !newUser.email) {
        return res.status(400).json({ message: "Name and email are required for a new user." });
    }

    try {
        const userToSave = new User(newUser);
        const savedUser = await userToSave.save();
        res.status(201).json(savedUser);

    } catch (error) {
        if (error.code === 11000) {
             return res.status(409).json({ message: "Email already exists." });
        }
        res.status(400).json({ message: "Error creating user", error: error.message });
    }
});

app.put('/users/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const updatedData = req.body;
        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $set: updatedData },
            { new: true, runValidators: true }
        );

        if (updatedUser) {
            res.status(200).json(updatedUser);
        } else {
            res.status(404).json({ message: `User with ID ${id} not found. Cannot update.` });
        }
    } catch (error) {
        if (error.name === 'CastError') {
             return res.status(400).json({ message: "Invalid User ID format." });
        }
        res.status(400).json({ message: "Error updating user", error: error.message });
    }
});


app.delete('/users/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const deletedUser = await User.findByIdAndDelete(id);

        if (deletedUser) {
            res.status(204).send();
        } else {
            res.status(404).json({ message: `User with ID ${id} not found. Cannot delete.` });
        }
    } catch (error) {
         if (error.name === 'CastError') {
             return res.status(400).json({ message: "Invalid User ID format." });
        }
        res.status(500).json({ message: "Error deleting user", error: error.message });
    }
});

app.use((req, res, next) => {
    res.status(404).send('<h1>404 Page Not Found</h1>');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
