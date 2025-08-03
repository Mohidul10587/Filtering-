import mongoose, { type Document, Schema } from "mongoose"

export interface IProduct extends Document {
  title: string
  slug: string
  description?: string
  price: number
  category: mongoose.Types.ObjectId
  subcategory: mongoose.Types.ObjectId
  childCategory: mongoose.Types.ObjectId
  brand: mongoose.Types.ObjectId
  extraFields: Record<string, any>
  images?: string[]
  inStock: boolean
  stockQuantity?: number
  sku?: string
  createdAt: Date
  updatedAt: Date
}

const ProductSchema = new Schema<IProduct>(
  {
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
      maxlength: [200, "Product title cannot exceed 200 characters"],
    },
    slug: {
      type: String,
      required: [true, "Product slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [200, "Product slug cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Product description cannot exceed 2000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: "SubCategory",
      required: [true, "SubCategory is required"],
    },
    childCategory: {
      type: Schema.Types.ObjectId,
      ref: "ChildCategory",
      required: [true, "ChildCategory is required"],
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      required: [true, "Brand is required"],
    },
    extraFields: {
      type: Schema.Types.Mixed,
      default: {},
    },
    images: [
      {
        type: String,
        trim: true,
      },
    ],
    inStock: {
      type: Boolean,
      default: true,
    },
    stockQuantity: {
      type: Number,
      min: [0, "Stock quantity cannot be negative"],
      default: 0,
    },
    sku: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Indexes for better query performance
ProductSchema.index({ slug: 1 })
ProductSchema.index({ title: 1 })
ProductSchema.index({ category: 1 })
ProductSchema.index({ subcategory: 1 })
ProductSchema.index({ childCategory: 1 })
ProductSchema.index({ brand: 1 })
ProductSchema.index({ price: 1 })
ProductSchema.index({ inStock: 1 })
ProductSchema.index({ sku: 1 })

// Compound indexes for common queries
ProductSchema.index({ category: 1, subcategory: 1, childCategory: 1 })
ProductSchema.index({ price: 1, inStock: 1 })

export default mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema)
