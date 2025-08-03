import mongoose, { type Document, Schema } from "mongoose"

export interface IBrand extends Document {
  title: string
  slug: string
  description?: string
  createdAt: Date
  updatedAt: Date
}

const BrandSchema = new Schema<IBrand>(
  {
    title: {
      type: String,
      required: [true, "Brand title is required"],
      trim: true,
      maxlength: [100, "Brand title cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      required: [true, "Brand slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [100, "Brand slug cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Brand description cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Indexes for better query performance
BrandSchema.index({ slug: 1 })
BrandSchema.index({ title: 1 })

export default mongoose.models.Brand || mongoose.model<IBrand>("Brand", BrandSchema)
