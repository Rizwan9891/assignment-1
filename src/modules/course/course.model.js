import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const courseSchema = new Schema({
    courseId: { type: mongoose.Types.ObjectId, auto: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    categoryIds: [{
        categoryId: { type: mongoose.Types.ObjectId, required: true, }
    }],
    subCategoryIds: [
        { subCategoryId: { type: mongoose.Types.ObjectId, required: true, } },
    ],
    isDeleted: { type: Boolean, default: false },
},
    { timestamps: true });

courseSchema.index({ courseId: 1 });
courseSchema.index({ createdAt: -1 });
courseSchema.index({ title: 1 });

const CourseModel = model('course', courseSchema);

export default CourseModel;