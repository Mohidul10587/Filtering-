import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import Category from "../lib/models/Category";
import SubCategory from "../lib/models/SubCategory";
import ChildCategory from "../lib/models/ChildCategory";
import Brand from "../lib/models/Brand";
import Product from "../lib/models/Product";

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

// Import models

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local"
  );
}

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    await Category.deleteMany({});
    await SubCategory.deleteMany({});
    await ChildCategory.deleteMany({});
    await Brand.deleteMany({});
    await Product.deleteMany({});
    console.log("Cleared existing data");

    // Seed Categories
    const categories = await Category.insertMany([
      { title: "Electronics", slug: "electronics" },
      { title: "Fashion & Clothing", slug: "fashion-clothing" },
      { title: "Furniture", slug: "furniture" },
      { title: "Sports & Fitness", slug: "sports-fitness" },
      { title: "Home & Garden", slug: "home-garden" },
    ]);
    console.log("Seeded categories");

    // Seed SubCategories
    const subCategories = await SubCategory.insertMany([
      {
        title: "Home Appliances",
        slug: "home-appliances",
        parentCategoryId: categories[0]._id,
      },
      {
        title: "Mobile & Computers",
        slug: "mobile-computers",
        parentCategoryId: categories[0]._id,
      },
      {
        title: "Men's Clothing",
        slug: "mens-clothing",
        parentCategoryId: categories[1]._id,
      },
      {
        title: "Women's Clothing",
        slug: "womens-clothing",
        parentCategoryId: categories[1]._id,
      },
      {
        title: "Living Room",
        slug: "living-room",
        parentCategoryId: categories[2]._id,
      },
      {
        title: "Bedroom",
        slug: "bedroom",
        parentCategoryId: categories[2]._id,
      },
      {
        title: "Fitness Equipment",
        slug: "fitness-equipment",
        parentCategoryId: categories[3]._id,
      },
      {
        title: "Sports Gear",
        slug: "sports-gear",
        parentCategoryId: categories[3]._id,
      },
      {
        title: "Kitchen",
        slug: "kitchen",
        parentCategoryId: categories[4]._id,
      },
    ]);
    console.log("Seeded subcategories");

    // Seed ChildCategories
    const childCategories = await ChildCategory.insertMany([
      {
        title: "Water Purifier",
        slug: "water-purifier",
        parentSubCategoryId: subCategories[0]._id,
        extraFields: [
          {
            title: "purificationTechnology",
            label: "Purification Technology",
            type: "multi-select",
            options: ["RO", "UV", "UF", "Carbon"],
          },
          {
            title: "capacity",
            label: "Capacity (litres)",
            type: "single-select",
            options: ["5L", "10L", "20L"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: ["White", "Black", "Blue", "Silver"],
          },
        ],
      },
      {
        title: "Smartphone",
        slug: "smartphone",
        parentSubCategoryId: subCategories[1]._id,
        extraFields: [
          {
            title: "storage",
            label: "Storage",
            type: "single-select",
            options: ["64GB", "128GB", "256GB", "512GB", "1TB"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: [
              "Black",
              "White",
              "Blue",
              "Red",
              "Green",
              "Purple",
              "Gold",
            ],
          },
          {
            title: "screenSize",
            label: "Screen Size",
            type: "single-select",
            options: ['5.5"', '6.1"', '6.4"', '6.7"'],
          },
        ],
      },
      {
        title: "Laptop",
        slug: "laptop",
        parentSubCategoryId: subCategories[1]._id,
        extraFields: [
          {
            title: "processor",
            label: "Processor",
            type: "multi-select",
            options: [
              "Intel i3",
              "Intel i5",
              "Intel i7",
              "AMD Ryzen 5",
              "AMD Ryzen 7",
              "Apple M1",
              "Apple M2",
            ],
          },
          {
            title: "ram",
            label: "RAM",
            type: "single-select",
            options: ["8GB", "16GB", "32GB"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: ["Silver", "Black", "White", "Gold", "Space Gray"],
          },
          {
            title: "screenSize",
            label: "Screen Size",
            type: "single-select",
            options: ['13"', '14"', '15"', '16"', '17"'],
          },
        ],
      },
      {
        title: "T-Shirt",
        slug: "t-shirt",
        parentSubCategoryId: subCategories[2]._id,
        extraFields: [
          {
            title: "size",
            label: "Size",
            type: "multi-select",
            options: ["XS", "S", "M", "L", "XL", "XXL"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: [
              "Black",
              "White",
              "Red",
              "Blue",
              "Green",
              "Yellow",
              "Gray",
              "Navy",
            ],
          },
          {
            title: "material",
            label: "Material",
            type: "multi-select",
            options: ["Cotton", "Polyester", "Cotton Blend", "Linen"],
          },
          {
            title: "fit",
            label: "Fit",
            type: "single-select",
            options: ["Slim Fit", "Regular Fit", "Loose Fit", "Oversized"],
          },
        ],
      },
      {
        title: "Jeans",
        slug: "jeans",
        parentSubCategoryId: subCategories[2]._id,
        extraFields: [
          {
            title: "size",
            label: "Size",
            type: "multi-select",
            options: ["28", "30", "32", "34", "36", "38", "40"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: [
              "Blue",
              "Black",
              "Gray",
              "White",
              "Light Blue",
              "Dark Blue",
            ],
          },
          {
            title: "fit",
            label: "Fit",
            type: "single-select",
            options: [
              "Skinny",
              "Slim",
              "Regular",
              "Straight",
              "Bootcut",
              "Relaxed",
            ],
          },
          {
            title: "wash",
            label: "Wash",
            type: "single-select",
            options: [
              "Light Wash",
              "Medium Wash",
              "Dark Wash",
              "Stone Wash",
              "Acid Wash",
            ],
          },
        ],
      },
      {
        title: "Dress",
        slug: "dress",
        parentSubCategoryId: subCategories[3]._id,
        extraFields: [
          {
            title: "size",
            label: "Size",
            type: "multi-select",
            options: ["XS", "S", "M", "L", "XL", "XXL"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: [
              "Black",
              "White",
              "Red",
              "Blue",
              "Pink",
              "Green",
              "Yellow",
              "Purple",
              "Floral",
              "Striped",
            ],
          },
          {
            title: "length",
            label: "Length",
            type: "single-select",
            options: ["Mini", "Knee Length", "Midi", "Maxi"],
          },
          {
            title: "occasion",
            label: "Occasion",
            type: "single-select",
            options: ["Casual", "Formal", "Party", "Wedding", "Office"],
          },
        ],
      },
      {
        title: "Sofa",
        slug: "sofa",
        parentSubCategoryId: subCategories[4]._id,
        extraFields: [
          {
            title: "material",
            label: "Material",
            type: "multi-select",
            options: ["Leather", "Fabric", "Wood", "Velvet", "Microfiber"],
          },
          {
            title: "seats",
            label: "Number of Seats",
            type: "single-select",
            options: ["2", "3", "5", "6"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: [
              "Black",
              "Brown",
              "White",
              "Gray",
              "Beige",
              "Blue",
              "Green",
              "Red",
            ],
          },
          {
            title: "size",
            label: "Size",
            type: "single-select",
            options: ["Small", "Medium", "Large", "Extra Large"],
          },
        ],
      },
      {
        title: "Bed",
        slug: "bed",
        parentSubCategoryId: subCategories[5]._id,
        extraFields: [
          {
            title: "size",
            label: "Size",
            type: "single-select",
            options: ["Single", "Double", "Queen", "King"],
          },
          {
            title: "material",
            label: "Material",
            type: "multi-select",
            options: ["Wood", "Metal", "Upholstered", "Leather"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: [
              "Brown",
              "White",
              "Black",
              "Natural Wood",
              "Gray",
              "Walnut",
            ],
          },
          {
            title: "style",
            label: "Style",
            type: "single-select",
            options: [
              "Modern",
              "Traditional",
              "Contemporary",
              "Rustic",
              "Minimalist",
            ],
          },
        ],
      },
      {
        title: "Treadmill",
        slug: "treadmill",
        parentSubCategoryId: subCategories[6]._id,
        extraFields: [
          {
            title: "motorPower",
            label: "Motor Power",
            type: "single-select",
            options: ["1.5 HP", "2.0 HP", "2.5 HP", "3.0 HP", "4.0 HP"],
          },
          {
            title: "size",
            label: "Size",
            type: "single-select",
            options: ["Compact", "Standard", "Large", "Commercial"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: ["Black", "Silver", "White", "Red", "Blue"],
          },
          {
            title: "foldable",
            label: "Foldable",
            type: "single-select",
            options: ["Yes", "No"],
          },
        ],
      },
      {
        title: "Football",
        slug: "football",
        parentSubCategoryId: subCategories[7]._id,
        extraFields: [
          {
            title: "size",
            label: "Size",
            type: "single-select",
            options: ["Size 3", "Size 4", "Size 5"],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: [
              "White",
              "Black",
              "Red",
              "Blue",
              "Yellow",
              "Green",
              "Orange",
            ],
          },
          {
            title: "material",
            label: "Material",
            type: "single-select",
            options: ["Leather", "Synthetic", "PVC", "Rubber"],
          },
          {
            title: "type",
            label: "Type",
            type: "single-select",
            options: ["Training", "Match", "Indoor", "Beach"],
          },
        ],
      },
      {
        title: "Cookware Set",
        slug: "cookware-set",
        parentSubCategoryId: subCategories[8]._id,
        extraFields: [
          {
            title: "material",
            label: "Material",
            type: "multi-select",
            options: [
              "Stainless Steel",
              "Non-stick",
              "Cast Iron",
              "Aluminum",
              "Copper",
              "Ceramic",
            ],
          },
          {
            title: "pieces",
            label: "Number of Pieces",
            type: "single-select",
            options: [
              "3 Pieces",
              "5 Pieces",
              "7 Pieces",
              "10 Pieces",
              "12 Pieces",
            ],
          },
          {
            title: "color",
            label: "Color",
            type: "multi-select",
            options: ["Silver", "Black", "Red", "Blue", "Copper", "Gold"],
          },
          {
            title: "size",
            label: "Size",
            type: "single-select",
            options: ["Small", "Medium", "Large", "Extra Large"],
          },
        ],
      },
    ]);
    console.log("Seeded child categories");

    // Seed Brands
    const brands = await Brand.insertMany([
      {
        title: "Kent",
        slug: "kent",
        description: "Leading water purifier brand",
      },
      {
        title: "Aquaguard",
        slug: "aquaguard",
        description: "Trusted water purification solutions",
      },
      {
        title: "Pureit",
        slug: "pureit",
        description: "Advanced water purification technology",
      },
      {
        title: "Livpure",
        slug: "livpure",
        description: "Smart water purifiers",
      },
      {
        title: "Blue Star",
        slug: "blue-star",
        description: "Premium home appliances",
      },
      {
        title: "Apple",
        slug: "apple",
        description: "Innovation in technology",
      },
      {
        title: "Samsung",
        slug: "samsung",
        description: "Global technology leader",
      },
      { title: "OnePlus", slug: "oneplus", description: "Never settle" },
      { title: "Xiaomi", slug: "xiaomi", description: "Mi ecosystem products" },
      { title: "Google", slug: "google", description: "Pixel smartphones" },
      {
        title: "Dell",
        slug: "dell",
        description: "Professional computing solutions",
      },
      { title: "HP", slug: "hp", description: "Technology that works for you" },
      {
        title: "Lenovo",
        slug: "lenovo",
        description: "Smarter technology for all",
      },
      { title: "Asus", slug: "asus", description: "In search of incredible" },
      { title: "Nike", slug: "nike", description: "Just do it" },
      { title: "Adidas", slug: "adidas", description: "Impossible is nothing" },
      { title: "Puma", slug: "puma", description: "Forever faster" },
      {
        title: "H&M",
        slug: "hm",
        description: "Fashion and quality at the best price",
      },
      { title: "Zara", slug: "zara", description: "Fast fashion retailer" },
      { title: "Uniqlo", slug: "uniqlo", description: "LifeWear for everyone" },
      {
        title: "Levi's",
        slug: "levis",
        description: "Original jeans since 1873",
      },
      {
        title: "IKEA",
        slug: "ikea",
        description: "Affordable furniture for everyone",
      },
      {
        title: "Ashley",
        slug: "ashley",
        description: "Home furniture solutions",
      },
      { title: "La-Z-Boy", slug: "la-z-boy", description: "Comfort furniture" },
      {
        title: "West Elm",
        slug: "west-elm",
        description: "Modern furniture and decor",
      },
      {
        title: "NordicTrack",
        slug: "nordictrack",
        description: "Fitness equipment leader",
      },
      { title: "Sole", slug: "sole", description: "Premium fitness equipment" },
      {
        title: "Prestige",
        slug: "prestige",
        description: "Kitchen appliances and cookware",
      },
      {
        title: "Hawkins",
        slug: "hawkins",
        description: "Pressure cookers and cookware",
      },
      {
        title: "Wonderchef",
        slug: "wonderchef",
        description: "Celebrity chef cookware",
      },
    ]);
    console.log("Seeded brands");

    // Seed Products
    const products = await Product.insertMany([
      {
        title: "PureIt Classic Water Purifier",
        slug: "pureit-classic-water-purifier",
        description:
          "Advanced water purification system with RO and UV technology for safe drinking water",
        price: 8500,
        category: categories[0]._id,
        subcategory: subCategories[0]._id,
        childCategory: childCategories[0]._id,
        brand: brands[2]._id,
        extraFields: {
          purificationTechnology: ["RO", "UV"],
          capacity: "10L",
          color: ["White"],
        },
        inStock: true,
        stockQuantity: 50,
        sku: "PUR-CLS-001",
      },
      {
        title: "Kent Grand Water Purifier",
        slug: "kent-grand-water-purifier",
        description:
          "Premium water purifier with advanced filtration and mineral retention technology",
        price: 15000,
        category: categories[0]._id,
        subcategory: subCategories[0]._id,
        childCategory: childCategories[0]._id,
        brand: brands[0]._id,
        extraFields: {
          purificationTechnology: ["RO", "Carbon"],
          capacity: "20L",
          color: ["White", "Blue"],
        },
        inStock: true,
        stockQuantity: 30,
        sku: "KNT-GRD-001",
      },
      {
        title: "Aquaguard Enhance Water Purifier",
        slug: "aquaguard-enhance-water-purifier",
        description: "Smart water purifier with UV and UF technology",
        price: 12000,
        category: categories[0]._id,
        subcategory: subCategories[0]._id,
        childCategory: childCategories[0]._id,
        brand: brands[1]._id,
        extraFields: {
          purificationTechnology: ["UV", "UF"],
          capacity: "10L",
          color: ["White", "Silver"],
        },
        inStock: true,
        stockQuantity: 25,
        sku: "AQG-ENH-001",
      },
      {
        title: "iPhone 15 Pro",
        slug: "iphone-15-pro",
        description:
          "Latest iPhone with advanced camera system and A17 Pro chip for professional photography",
        price: 134900,
        category: categories[0]._id,
        subcategory: subCategories[1]._id,
        childCategory: childCategories[1]._id,
        brand: brands[5]._id,
        extraFields: {
          storage: "256GB",
          color: ["Black", "White", "Blue"],
          screenSize: '6.1"',
        },
        inStock: true,
        stockQuantity: 25,
        sku: "APL-IP15P-256",
      },
      {
        title: "Samsung Galaxy S24",
        slug: "samsung-galaxy-s24",
        description:
          "Premium Android smartphone with excellent camera and AI features",
        price: 79999,
        category: categories[0]._id,
        subcategory: subCategories[1]._id,
        childCategory: childCategories[1]._id,
        brand: brands[6]._id,
        extraFields: {
          storage: "128GB",
          color: ["Black", "Purple"],
          screenSize: '6.1"',
        },
        inStock: true,
        stockQuantity: 40,
        sku: "SAM-GS24-128",
      },
      {
        title: "OnePlus 12",
        slug: "oneplus-12",
        description:
          "Flagship smartphone with fast charging and premium design",
        price: 64999,
        category: categories[0]._id,
        subcategory: subCategories[1]._id,
        childCategory: childCategories[1]._id,
        brand: brands[7]._id,
        extraFields: {
          storage: "256GB",
          color: ["Black", "Green"],
          screenSize: '6.7"',
        },
        inStock: true,
        stockQuantity: 35,
        sku: "ONP-12-256",
      },
      {
        title: "MacBook Air M2",
        slug: "macbook-air-m2",
        description:
          "Lightweight laptop with Apple M2 chip for exceptional performance and battery life",
        price: 114900,
        category: categories[0]._id,
        subcategory: subCategories[1]._id,
        childCategory: childCategories[2]._id,
        brand: brands[5]._id,
        extraFields: {
          processor: ["Apple M2"],
          ram: "8GB",
          color: ["Silver", "Space Gray"],
          screenSize: '13"',
        },
        inStock: true,
        stockQuantity: 20,
        sku: "APL-MBA-M2-8",
      },
      {
        title: "Dell XPS 13",
        slug: "dell-xps-13",
        description:
          "Premium ultrabook with Intel processor and stunning display",
        price: 89990,
        category: categories[0]._id,
        subcategory: subCategories[1]._id,
        childCategory: childCategories[2]._id,
        brand: brands[10]._id,
        extraFields: {
          processor: ["Intel i7"],
          ram: "16GB",
          color: ["Silver"],
          screenSize: '13"',
        },
        inStock: true,
        stockQuantity: 15,
        sku: "DEL-XPS13-I7",
      },
      {
        title: "HP Pavilion 15",
        slug: "hp-pavilion-15",
        description:
          "Versatile laptop for work and entertainment with modern design",
        price: 65990,
        category: categories[0]._id,
        subcategory: subCategories[1]._id,
        childCategory: childCategories[2]._id,
        brand: brands[11]._id,
        extraFields: {
          processor: ["Intel i5"],
          ram: "8GB",
          color: ["Silver"],
          screenSize: '15"',
        },
        inStock: true,
        stockQuantity: 30,
        sku: "HP-PAV15-I5",
      },
      {
        title: "Nike Dri-FIT T-Shirt",
        slug: "nike-dri-fit-t-shirt",
        description:
          "Moisture-wicking athletic t-shirt for superior comfort during workouts",
        price: 1999,
        category: categories[1]._id,
        subcategory: subCategories[2]._id,
        childCategory: childCategories[3]._id,
        brand: brands[14]._id,
        extraFields: {
          size: ["M", "L", "XL"],
          color: ["Black", "White", "Blue"],
          material: ["Polyester"],
          fit: "Regular Fit",
        },
        inStock: true,
        stockQuantity: 100,
        sku: "NIK-DRI-TSH",
      },
      {
        title: "Adidas Originals Tee",
        slug: "adidas-originals-tee",
        description: "Classic cotton t-shirt with iconic three stripes design",
        price: 2499,
        category: categories[1]._id,
        subcategory: subCategories[2]._id,
        childCategory: childCategories[3]._id,
        brand: brands[15]._id,
        extraFields: {
          size: ["S", "M", "L"],
          color: ["Black", "White"],
          material: ["Cotton"],
          fit: "Slim Fit",
        },
        inStock: true,
        stockQuantity: 80,
        sku: "ADI-ORG-TEE",
      },
      {
        title: "H&M Cotton T-Shirt",
        slug: "hm-cotton-t-shirt",
        description: "Basic cotton t-shirt in various colors for everyday wear",
        price: 799,
        category: categories[1]._id,
        subcategory: subCategories[2]._id,
        childCategory: childCategories[3]._id,
        brand: brands[17]._id,
        extraFields: {
          size: ["S", "M", "L", "XL"],
          color: ["White", "Gray", "Navy"],
          material: ["Cotton"],
          fit: "Regular Fit",
        },
        inStock: true,
        stockQuantity: 150,
        sku: "HM-COT-TSH",
      },
      {
        title: "Levi's 511 Slim Jeans",
        slug: "levis-511-slim-jeans",
        description:
          "Classic slim-fit jeans with authentic Levi's styling and comfort",
        price: 4999,
        category: categories[1]._id,
        subcategory: subCategories[2]._id,
        childCategory: childCategories[4]._id,
        brand: brands[20]._id,
        extraFields: {
          size: ["30", "32", "34"],
          color: ["Blue", "Black"],
          fit: "Slim",
          wash: "Dark Wash",
        },
        inStock: true,
        stockQuantity: 60,
        sku: "LEV-511-SLIM",
      },
      {
        title: "Zara Floral Dress",
        slug: "zara-floral-dress",
        description:
          "Elegant floral dress perfect for casual and semi-formal occasions",
        price: 3999,
        category: categories[1]._id,
        subcategory: subCategories[3]._id,
        childCategory: childCategories[5]._id,
        brand: brands[18]._id,
        extraFields: {
          size: ["S", "M", "L"],
          color: ["Floral", "Blue"],
          length: "Midi",
          occasion: "Casual",
        },
        inStock: true,
        stockQuantity: 45,
        sku: "ZAR-FLR-DRS",
      },
      {
        title: "H&M Party Dress",
        slug: "hm-party-dress",
        description:
          "Stylish party dress available in multiple colors and sizes",
        price: 2999,
        category: categories[1]._id,
        subcategory: subCategories[3]._id,
        childCategory: childCategories[5]._id,
        brand: brands[17]._id,
        extraFields: {
          size: ["XS", "S", "M"],
          color: ["Black", "Red"],
          length: "Mini",
          occasion: "Party",
        },
        inStock: true,
        stockQuantity: 35,
        sku: "HM-PTY-DRS",
      },
      {
        title: "IKEA Comfort Sofa",
        slug: "ikea-comfort-sofa",
        description:
          "Comfortable 3-seater sofa perfect for modern living rooms",
        price: 25000,
        category: categories[2]._id,
        subcategory: subCategories[4]._id,
        childCategory: childCategories[6]._id,
        brand: brands[21]._id,
        extraFields: {
          material: ["Fabric"],
          seats: "3",
          color: ["Gray"],
          size: "Medium",
        },
        inStock: true,
        stockQuantity: 10,
        sku: "IKE-COM-SOF",
      },
      {
        title: "La-Z-Boy Royal Leather Sofa",
        slug: "la-z-boy-royal-leather-sofa",
        description:
          "Premium leather sofa with reclining features and superior comfort",
        price: 85000,
        category: categories[2]._id,
        subcategory: subCategories[4]._id,
        childCategory: childCategories[6]._id,
        brand: brands[23]._id,
        extraFields: {
          material: ["Leather"],
          seats: "5",
          color: ["Brown"],
          size: "Large",
        },
        inStock: true,
        stockQuantity: 5,
        sku: "LZB-RYL-SOF",
      },
      {
        title: "West Elm Modern Queen Bed",
        slug: "west-elm-modern-queen-bed",
        description:
          "Contemporary queen bed frame with clean lines and quality construction",
        price: 45000,
        category: categories[2]._id,
        subcategory: subCategories[5]._id,
        childCategory: childCategories[7]._id,
        brand: brands[24]._id,
        extraFields: {
          size: "Queen",
          material: ["Wood"],
          color: ["Walnut"],
          style: "Modern",
        },
        inStock: true,
        stockQuantity: 8,
        sku: "WE-MOD-QBD",
      },
      {
        title: "IKEA King Bed Frame",
        slug: "ikea-king-bed-frame",
        description:
          "Minimalist king bed frame with storage options and modern design",
        price: 35000,
        category: categories[2]._id,
        subcategory: subCategories[5]._id,
        childCategory: childCategories[7]._id,
        brand: brands[21]._id,
        extraFields: {
          size: "King",
          material: ["Wood"],
          color: ["White"],
          style: "Minimalist",
        },
        inStock: true,
        stockQuantity: 12,
        sku: "IKE-KNG-BED",
      },
      {
        title: "NordicTrack T Series Treadmill",
        slug: "nordictrack-t-series-treadmill",
        description:
          "Professional-grade treadmill with advanced features and iFit compatibility",
        price: 89999,
        category: categories[3]._id,
        subcategory: subCategories[6]._id,
        childCategory: childCategories[8]._id,
        brand: brands[25]._id,
        extraFields: {
          motorPower: "2.5 HP",
          size: "Standard",
          color: ["Black"],
          foldable: "Yes",
        },
        inStock: true,
        stockQuantity: 6,
        sku: "NT-TSERIES-TM",
      },
      {
        title: "Sole F80 Treadmill",
        slug: "sole-f80-treadmill",
        description:
          "Heavy-duty treadmill with powerful motor and advanced cushioning system",
        price: 125000,
        category: categories[3]._id,
        subcategory: subCategories[6]._id,
        childCategory: childCategories[8]._id,
        brand: brands[26]._id,
        extraFields: {
          motorPower: "3.0 HP",
          size: "Large",
          color: ["Black", "Silver"],
          foldable: "Yes",
        },
        inStock: true,
        stockQuantity: 4,
        sku: "SOL-F80-TM",
      },
      {
        title: "Nike Premier Football",
        slug: "nike-premier-football",
        description:
          "Professional-quality football with superior grip and durability",
        price: 2999,
        category: categories[3]._id,
        subcategory: subCategories[7]._id,
        childCategory: childCategories[9]._id,
        brand: brands[14]._id,
        extraFields: {
          size: "Size 5",
          color: ["White", "Black"],
          material: "Synthetic",
          type: "Match",
        },
        inStock: true,
        stockQuantity: 50,
        sku: "NIK-PREM-FB",
      },
      {
        title: "Adidas Brazuca Football",
        slug: "adidas-brazuca-football",
        description:
          "Training football with excellent flight characteristics and durability",
        price: 3999,
        category: categories[3]._id,
        subcategory: subCategories[7]._id,
        childCategory: childCategories[9]._id,
        brand: brands[15]._id,
        extraFields: {
          size: "Size 5",
          color: ["White", "Blue", "Red"],
          material: "Synthetic",
          type: "Training",
        },
        inStock: true,
        stockQuantity: 40,
        sku: "ADI-BRZ-FB",
      },
      {
        title: "Prestige Deluxe Cookware Set",
        slug: "prestige-deluxe-cookware-set",
        description:
          "Premium stainless steel cookware set with multiple pieces for all cooking needs",
        price: 8999,
        category: categories[4]._id,
        subcategory: subCategories[8]._id,
        childCategory: childCategories[10]._id,
        brand: brands[27]._id,
        extraFields: {
          material: ["Stainless Steel"],
          pieces: "7 Pieces",
          color: ["Silver"],
          size: "Medium",
        },
        inStock: true,
        stockQuantity: 25,
        sku: "PRE-DLX-CWS",
      },
      {
        title: "Hawkins Non-stick Cookware Set",
        slug: "hawkins-non-stick-cookware-set",
        description:
          "Non-stick cookware set with easy cleaning and healthy cooking features",
        price: 5999,
        category: categories[4]._id,
        subcategory: subCategories[8]._id,
        childCategory: childCategories[10]._id,
        brand: brands[28]._id,
        extraFields: {
          material: ["Non-stick"],
          pieces: "5 Pieces",
          color: ["Black"],
          size: "Small",
        },
        inStock: true,
        stockQuantity: 30,
        sku: "HAW-NS-CWS",
      },
      {
        title: "Wonderchef Royal Cookware Set",
        slug: "wonderchef-royal-cookware-set",
        description:
          "Celebrity chef designed cookware set with premium materials and design",
        price: 12999,
        category: categories[4]._id,
        subcategory: subCategories[8]._id,
        childCategory: childCategories[10]._id,
        brand: brands[29]._id,
        extraFields: {
          material: ["Stainless Steel", "Non-stick"],
          pieces: "10 Pieces",
          color: ["Silver", "Red"],
          size: "Large",
        },
        inStock: true,
        stockQuantity: 15,
        sku: "WC-RYL-CWS",
      },
    ]);
    console.log("Seeded products");

    console.log(`
🎉 Database seeded successfully!

📊 Summary:
- Categories: ${categories.length}
- SubCategories: ${subCategories.length}
- ChildCategories: ${childCategories.length}
- Brands: ${brands.length}
- Products: ${products.length}

🚀 You can now start the development server with: npm run dev
    `);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
