import mongoose, { type Document, Schema } from "mongoose"

export interface ICategory extends Document {
  title: string
  slug: string
  description?: string
  createdAt: Date
  updatedAt: Date
}

const CategorySchema = new Schema<ICategory>(
  {
    title: {
      type: String,
      required: [true, "Category title is required"],
      trim: true,
      maxlength: [100, "Category title cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      required: [true, "Category slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [100, "Category slug cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Category description cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Indexes for better query performance
CategorySchema.index({ slug: 1 })
CategorySchema.index({ title: 1 })

export default mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema)
