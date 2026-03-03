import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
    {
        customerId: {
            type: String,
            required: [true, 'Customer ID is required'],
            unique: true,
            trim: true,
        },
        storeName: {
            type: String,
            required: [true, 'Store name is required'],
            trim: true,
        },
        ownerName: {
            type: String,
            required: [true, 'Owner name is required'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
        },
        // GPS coordinates of the Kirana store
        location: {
            lat: { type: Number, required: [true, 'Latitude is required'] },
            lng: { type: Number, required: [true, 'Longitude is required'] },
        },
        // Full address for delivery
        address: {
            street: String,
            city: String,
            state: String,
            pincode: String,
        },
        gstNumber: {
            type: String,
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        // Credit limit for B2B purchases
        creditLimit: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;