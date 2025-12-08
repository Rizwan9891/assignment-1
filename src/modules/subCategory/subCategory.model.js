import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const subCategorySchema = new Schema({
    subCategoryId: { type: mongoose.Types.ObjectId, auto: true },
    categoryId: { type: mongoose.Types.ObjectId, required: true, },
    subCategoryName: { type: String, required: true, trim: true },
    description: { type: String },
    isDeleted: { type: Boolean, default: false },
},
    { timestamps: true });

subCategorySchema.index({ subCategoryId: 1 });
subCategorySchema.index({ categoryId: 1 });
subCategorySchema.index({ createdAt: -1 });
subCategorySchema.index({ categoryId: 1, subCategoryName: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });

export default mongoose.models.subcategory || mongoose.model('subcategory', subCategorySchema);