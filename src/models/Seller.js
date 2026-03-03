import mongoose from 'mongoose';

const sellerSchema = new mongoose.Schema(
    {
        sellerId: {
            type: String,
            required: [true, 'Seller ID is required'],
            unique: true,
            trim: true,
        },
        companyName: {
            type: String,
            required: [true, 'Company name is required'],
            trim: true,
        },
        contactPerson: {
            type: String,
            required: true,
        },
        phone: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
        },
        // Seller's warehouse/factory location
        location: {
            lat: { type: Number, required: [true, 'Latitude is required'] },
            lng: { type: Number, required: [true, 'Longitude is required'] },
        },
        address: {
            street: String,
            city: String,
            state: String,
            pincode: String,
        },
        gstNumber: {
            type: String,
            required: true,
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        rating: {
            type: Number,
            min: 0,
            max: 5,
            default: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const Seller = mongoose.model('Seller', sellerSchema);
export default Seller;