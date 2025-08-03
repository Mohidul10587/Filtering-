import mongoose, { type Document, Schema } from "mongoose"

export interface IExtraField {
  title: string
  label: string
  type: "single-select" | "multi-select"
  options: string[]
}

export interface IChildCategory extends Document {
  title: string
  slug: string
  description?: string
  parentSubCategoryId: mongoose.Types.ObjectId
  extraFields: IExtraField[]
  createdAt: Date
  updatedAt: Date
}

const ExtraFieldSchema = new Schema<IExtraField>({
  title: {
    type: String,
    required: [true, "Extra field title is required"],
    trim: true,
  },
  label: {
    type: String,
    required: [true, "Extra field label is required"],
    trim: true,
  },
  type: {
    type: String,
    required: [true, "Extra field type is required"],
    enum: ["single-select", "multi-select"],
  },
  options: [
    {
      type: String,
      required: true,
      trim: true,
    },
  ],
})

const ChildCategorySchema = new Schema<IChildCategory>(
  {
    title: {
      type: String,
      required: [true, "ChildCategory title is required"],
      trim: true,
      maxlength: [100, "ChildCategory title cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      required: [true, "ChildCategory slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [100, "ChildCategory slug cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "ChildCategory description cannot exceed 500 characters"],
    },
    parentSubCategoryId: {
      type: Schema.Types.ObjectId,
      ref: "SubCategory",
      required: [true, "Parent subcategory is required"],
    },
    extraFields: [ExtraFieldSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Indexes for better query performance
ChildCategorySchema.index({ slug: 1 })
ChildCategorySchema.index({ title: 1 })
ChildCategorySchema.index({ parentSubCategoryId: 1 })

export default mongoose.models.ChildCategory || mongoose.model<IChildCategory>("ChildCategory", ChildCategorySchema)
