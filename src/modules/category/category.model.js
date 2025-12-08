import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const categorySchema = new Schema({
    categoryId: { type: mongoose.Types.ObjectId, auto: true },
    categoryName: { type: String, required: true, trim: true },
    description: { type: String },
    isDeleted: { type: Boolean, default: false },
},
    { timestamps: true });

categorySchema.index({ categoryId: 1 });
categorySchema.index({ createdAt: -1 });
categorySchema.index({ categoryName: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });

const CategoryModel = model('category', categorySchema);

export default CategoryModel;
