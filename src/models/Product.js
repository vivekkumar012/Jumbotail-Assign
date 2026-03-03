import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        productId: {
            type: String,
            required: [true, 'Product ID is required'],
            unique: true,
            trim: true,
        },
        sellerId: {
            type: String,
            required: [true, 'Seller ID is required'],
            ref: 'Seller',
        },
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
        },
        description: {
            type: String,
        },
        category: {
            type: String,
            enum: ['grocery', 'beverages', 'snacks', 'dairy', 'personal_care', 'household', 'other'],
            default: 'other',
        },
        // Price per unit in INR
        sellingPrice: {
            type: Number,
            required: [true, 'Selling price is required'],
            min: 0,
        },
        mrp: {
            type: Number,
            min: 0,
        },
        // Physical attributes needed for shipping calculation
        attributes: {
            // Weight in KG - used directly in shipping cost formula
            weightKg: {
                type: Number,
                required: [true, 'Product weight is required'],
                min: 0.001,
            },
            // Dimensions in CM
            dimensionCm: {
                length: { type: Number, required: true },
                width: { type: Number, required: true },
                height: { type: Number, required: true },
            },
        },
        sku: {
            type: String,
            trim: true,
        },
        stockQuantity: {
            type: Number,
            default: 0,
        },
        unit: {
            type: String,
            default: 'piece', // piece, kg, litre, etc.
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);
export default Product;