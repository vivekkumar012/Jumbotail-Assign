import mongoose from 'mongoose';

const warehouseSchema = new mongoose.Schema(
    {
        warehouseId: {
            type: String,
            required: [true, 'Warehouse ID is required'],
            unique: true,
            trim: true,
        },
        name: {
            type: String,
            required: [true, 'Warehouse name is required'],
            trim: true,
        },
        // GPS coordinates - used for distance calculations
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
        contactPhone: String,
        contactEmail: String,
        // Maximum storage capacity in cubic meters
        capacityCubicMeter: {
            type: Number,
            default: 1000,
        },
        isOperational: {
            type: Boolean,
            default: true,
        },
        // Operating hours e.g., "Mon-Sat 9AM-6PM"
        operatingHours: {
            type: String,
            default: 'Mon-Sat 9AM-6PM',
        },
    },
    { timestamps: true }
);

const Warehouse = mongoose.model('Warehouse', warehouseSchema);
export default Warehouse;