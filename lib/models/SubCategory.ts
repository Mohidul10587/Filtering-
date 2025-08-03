import mongoose, { type Document, Schema } from "mongoose"

export interface ISubCategory extends Document {
  title: string
  slug: string
  description?: string
  parentCategoryId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const SubCategorySchema = new Schema<ISubCategory>(
  {
    title: {
      type: String,
      required: [true, "SubCategory title is required"],
      trim: true,
      maxlength: [100, "SubCategory title cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      required: [true, "SubCategory slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [100, "SubCategory slug cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "SubCategory description cannot exceed 500 characters"],
    },
    parentCategoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Parent category is required"],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Indexes for better query performance
SubCategorySchema.index({ slug: 1 })
SubCategorySchema.index({ title: 1 })
SubCategorySchema.index({ parentCategoryId: 1 })

export default mongoose.models.SubCategory || mongoose.model<ISubCategory>("SubCategory", SubCategorySchema)
