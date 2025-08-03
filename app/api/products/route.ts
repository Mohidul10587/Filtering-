import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import Product from "@/lib/models/Product"
import Category from "@/lib/models/Category"
import SubCategory from "@/lib/models/SubCategory"
import ChildCategory from "@/lib/models/ChildCategory"
import Brand from "@/lib/models/Brand"

export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const searchParams = request.nextUrl.searchParams

    // Get filter parameters from URL (using slugs with double hyphens)
    const categorySlugs = searchParams.get("categories")?.split("--").filter(Boolean) || []
    const subCategorySlugs = searchParams.get("subCategories")?.split("--").filter(Boolean) || []
    const childCategorySlugs = searchParams.get("childCategories")?.split("--").filter(Boolean) || []
    const brandSlugs = searchParams.get("brands")?.split("--").filter(Boolean) || []

    // Get price range filters
    const minPrice = searchParams.get("minPrice") ? Number.parseInt(searchParams.get("minPrice")!) : null
    const maxPrice = searchParams.get("maxPrice") ? Number.parseInt(searchParams.get("maxPrice")!) : null

    const extraFilters: Record<string, string | string[]> = {}

    // Get extra field filters
    for (const [key, value] of searchParams.entries()) {
      if (!["categories", "subCategories", "childCategories", "brands", "minPrice", "maxPrice"].includes(key)) {
        if (value.includes("--")) {
          extraFilters[key] = value.split("--").filter(Boolean)
        } else {
          extraFilters[key] = value
        }
      }
    }

    // Get all data for filtering
    const [categories, subCategories, childCategories, brands] = await Promise.all([
      Category.find({}).lean(),
      SubCategory.find({}).lean(),
      ChildCategory.find({}).lean(),
      Brand.find({}).lean(),
    ])

    // Helper functions to convert between slugs and IDs
    const getCategoryIdBySlug = (slug: string) => {
      const category = categories.find((cat) => cat.slug === slug)
      return category ? category._id : null
    }

    const getSubCategoryIdBySlug = (slug: string) => {
      const subCategory = subCategories.find((sub) => sub.slug === slug)
      return subCategory ? subCategory._id : null
    }

    const getChildCategoryIdBySlug = (slug: string) => {
      const childCategory = childCategories.find((child) => child.slug === slug)
      return childCategory ? childCategory._id : null
    }

    const getBrandIdBySlug = (slug: string) => {
      const brand = brands.find((brand) => brand.slug === slug)
      return brand ? brand._id : null
    }

    // Convert slugs to IDs for filtering
    const categoryIds = categorySlugs.map(getCategoryIdBySlug).filter(Boolean)
    const subCategoryIds = subCategorySlugs.map(getSubCategoryIdBySlug).filter(Boolean)
    const childCategoryIds = childCategorySlugs.map(getChildCategoryIdBySlug).filter(Boolean)
    const brandIds = brandSlugs.map(getBrandIdBySlug).filter(Boolean)

    // Build MongoDB query
    const query: any = { inStock: true }

    if (categoryIds.length > 0) {
      query.category = { $in: categoryIds }
    }
    if (subCategoryIds.length > 0) {
      query.subcategory = { $in: subCategoryIds }
    }
    if (childCategoryIds.length > 0) {
      query.childCategory = { $in: childCategoryIds }
    }
    if (brandIds.length > 0) {
      query.brand = { $in: brandIds }
    }

    // Price range filter
    if (minPrice !== null || maxPrice !== null) {
      query.price = {}
      if (minPrice !== null) query.price.$gte = minPrice
      if (maxPrice !== null) query.price.$lte = maxPrice
    }

    // Extra fields filter
    for (const [key, value] of Object.entries(extraFilters)) {
      if (!value || (Array.isArray(value) && value.length === 0)) continue

      if (Array.isArray(value)) {
        query[`extraFields.${key}`] = { $in: value }
      } else {
        query[`extraFields.${key}`] = value
      }
    }

    // Get filtered products
    const filteredProducts = await Product.find(query).lean()

    // Calculate counts for filter options
    const counts: Record<string, Record<string, number>> = {}

    // Get available extra fields based on current selections
    let availableChildCategories = childCategories

    if (categoryIds.length > 0 || subCategoryIds.length > 0 || childCategoryIds.length > 0) {
      availableChildCategories = childCategories.filter((child) => {
        if (childCategoryIds.length > 0) {
          return childCategoryIds.some((id) => id.equals(child._id))
        }

        if (subCategoryIds.length > 0) {
          return subCategoryIds.some((id) => id.equals(child.parentSubCategoryId))
        }

        if (categoryIds.length > 0) {
          const parentSubCategory = subCategories.find((sub) => sub._id.equals(child.parentSubCategoryId))
          return parentSubCategory && categoryIds.some((id) => id.equals(parentSubCategory.parentCategoryId))
        }

        return true
      })
    }

    // Get all available extra fields
    const availableExtraFields = new Set<string>()
    availableChildCategories.forEach((child) => {
      child.extraFields.forEach((field) => {
        availableExtraFields.add(field.title)
      })
    })

    // Calculate counts for each extra field
    for (const fieldTitle of availableExtraFields) {
      const queryWithoutCurrentField = { ...query }
      delete queryWithoutCurrentField[`extraFields.${fieldTitle}`]

      const productsForCounting = await Product.find(queryWithoutCurrentField).lean()

      counts[fieldTitle] = {}
      productsForCounting.forEach((product) => {
        const fieldValue = product.extraFields[fieldTitle]
        if (Array.isArray(fieldValue)) {
          fieldValue.forEach((v) => {
            counts[fieldTitle][v] = (counts[fieldTitle][v] || 0) + 1
          })
        } else if (fieldValue) {
          counts[fieldTitle][fieldValue] = (counts[fieldTitle][fieldValue] || 0) + 1
        }
      })
    }

    // Calculate price range
    const allProducts = await Product.find({ inStock: true }).lean()
    const allPrices = allProducts.map((p) => p.price)
    const priceRange = {
      min: Math.min(...allPrices),
      max: Math.max(...allPrices),
    }

    // Calculate counts for categories, subcategories, child categories, and brands
    const calculateCounts = async (field: string, collection: any[], idField: string) => {
      const countsMap: Record<string, number> = {}

      for (const item of collection) {
        const queryForCount = { ...query }
        delete queryForCount[idField]
        queryForCount[idField] = item._id

        const count = await Product.countDocuments(queryForCount)
        countsMap[item.slug] = count
      }

      return countsMap
    }

    const [categoryCounts, subCategoryCounts, childCategoryCounts, brandCounts] = await Promise.all([
      calculateCounts("category", categories, "category"),
      calculateCounts("subCategory", subCategories, "subcategory"),
      calculateCounts("childCategory", childCategories, "childCategory"),
      calculateCounts("brand", brands, "brand"),
    ])

    // Transform products to include titles for display
    const transformedProducts = filteredProducts.map((product) => {
      const category = categories.find((cat) => cat._id.equals(product.category))
      const subCategory = subCategories.find((sub) => sub._id.equals(product.subcategory))
      const childCategory = childCategories.find((child) => child._id.equals(product.childCategory))
      const brand = brands.find((brand) => brand._id.equals(product.brand))

      return {
        ...product,
        _id: product._id.toString(),
        category: product.category.toString(),
        subcategory: product.subcategory.toString(),
        childCategory: product.childCategory.toString(),
        brand: product.brand.toString(),
        categoryTitle: category?.title || "",
        subCategoryTitle: subCategory?.title || "",
        childCategoryTitle: childCategory?.title || "",
        brandTitle: brand?.title || "",
      }
    })

    // Transform collections for response
    const transformedCategories = categories.map((cat) => ({
      ...cat,
      _id: cat._id.toString(),
    }))

    const transformedSubCategories = subCategories.map((sub) => ({
      ...sub,
      _id: sub._id.toString(),
      parentCategoryId: sub.parentCategoryId.toString(),
    }))

    const transformedChildCategories = childCategories.map((child) => ({
      ...child,
      _id: child._id.toString(),
      parentSubCategoryId: child.parentSubCategoryId.toString(),
    }))

    const transformedBrands = brands.map((brand) => ({
      ...brand,
      _id: brand._id.toString(),
    }))

    return NextResponse.json({
      products: transformedProducts,
      categories: transformedCategories,
      subCategories: transformedSubCategories,
      childCategories: transformedChildCategories,
      brands: transformedBrands,
      counts,
      categoryCounts,
      subCategoryCounts,
      childCategoryCounts,
      brandCounts,
      priceRange,
      total: filteredProducts.length,
    })
  } catch (error) {
    console.error("API Error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
