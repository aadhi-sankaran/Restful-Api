import mongoose from "mongoose";
const Schema = mongoose.Schema;

const GeoSchema = new mongoose.Schema({
    lat: {
        type: Number
    },
    lng: {
        type: Number
    }
}, { _id: false });

const AddressSchema = new mongoose.Schema({
    street: {
        type: String,
        trim: true
    },
    city: {
        type: String,
        trim: true
    },
    pincode: {
        type: String,
        trim: true
    },
    geo: GeoSchema
}, { _id: false });

const CompanySchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true
    },
    website: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    position: {
        type: String,
        trim: true
    }
}, { _id: false });

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    age: {
        type: Number,
        min: 0,
        max: 150
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        trim: true
    },
    hobbies: [{
        type: String,
        trim: true
    }],
    address: AddressSchema,
    company: CompanySchema,
}, {
    timestamps: true,
    collection: 'users',
    toJSON: {
        transform: (doc, ret) => {
            delete ret.__v;
            return ret;
        }
    }
});

const User = mongoose.model('User', UserSchema);

export default User;