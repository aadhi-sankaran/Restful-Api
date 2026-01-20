import User from "./User.js";
import mongoose from 'mongoose';

const getNextSequenceValue = async (sequenceName, session) => {
    const sequenceDocument = await Counter.findByIdAndUpdate(
        sequenceName,
        { $inc: { seq: 1 } },
        {
            new: true,
            upsert: true,
            session: session
        }
    );
    return sequenceDocument.seq;
}

export const Index = async (req, res) => {
    try {
        const users = await User.find({});
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Error fetching users", error: error.message });
    }
};

export const Create = async (req, res) => {
    const newUserBody = req.body;

    if (!newUserBody.name || !newUserBody.email) {
        return res.status(400).json({ message: "Name and email are required for a new user." });
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const nextId = await getNextSequenceValue("userId", session);
        const userToSave = new User({
            id: nextId,
            ...newUserBody
        });

        const savedUser = await userToSave.save({ session });
        await session.commitTransaction();
        session.endSession();

        return res.status(201).json(savedUser);

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: "Error creating user", error: error.message });
    }
};

export const Show = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const user = await User.findOne({ id: id });

        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: `User with ID ${id} not found.` });
        }
    } catch (error) {
        res.status(500).json({ message: "Error fetching user", error: error.message });
    }
};


export const UserUpdate = async (req, res) => {
    const id = parseInt(req.params.id);
    const updatedData = req.body;

    try {
        const updatedUser = await User.findOneAndUpdate(
            { id: id },
            { $set: updatedData },
            {
                new: true,
                runValidators: true
            }
        );

        if (updatedUser) {
            res.status(200).json(updatedUser);
        } else {
            res.status(404).json({ message: `User with ID ${id} not found. Cannot update.` });
        }
    } catch (error) {
        res.status(400).json({ message: "Error updating user", error: error.message });
    }
};


export const Delete = async (req, res) => {
    const id = parseInt(req.params.id);

    try {
        const deletedUser = await User.findOneAndDelete({ id: id });

        if (deletedUser) {
            res.status(204).send();
        } else {
            res.status(404).json({ message: `User with ID ${id} not found. Cannot delete.` });
        }
    } catch (error) {
        res.status(500).json({ message: "Error deleting user", error: error.message });
    }
};
