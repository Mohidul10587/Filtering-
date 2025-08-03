"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { X, Search, ChevronDown, ChevronUp, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import ProductsSection from "./ProductsSection";

export type Product = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  category: string;
  subCategory: string;
  childCategory: string;
  brand: string;
  price: number;
  categoryId: string;
  subCategoryId: string;
  childCategoryId: string;
  brandId: string;
  extraFields: Record<string, any>;
  images?: string[];
  inStock: boolean;
  stockQuantity?: number;
  sku?: string;
  categoryTitle: string;
  subCategoryTitle: string;
  childCategoryTitle: string;
  brandTitle: string;
};

type ExtraField = {
  title: string;
  label: string;
  type: "multi-select" | "single-select";
  options: string[];
};

type CategoryData = {
  _id: string;
  title: string;
  slug: string;
};

type SubCategoryData = {
  _id: string;
  title: string;
  slug: string;
  parentCategoryId: string;
};

type ChildCategoryData = {
  _id: string;
  title: string;
  slug: string;
  parentSubCategoryId: string;
  extraFields: ExtraField[];
};

type BrandData = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  logo?: string;
};

type ApiResponse = {
  products: Product[];
  categories: CategoryData[];
  subCategories: SubCategoryData[];
  childCategories: ChildCategoryData[];
  brands: BrandData[];
  counts: Record<string, Record<string, number>>;
  categoryCounts: Record<string, number>;
  subCategoryCounts: Record<string, number>;
  childCategoryCounts: Record<string, number>;
  brandCounts: Record<string, number>;
  priceRange: { min: number; max: number };
  total: number;
};

const fetcher = async (url: string): Promise<ApiResponse> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }
  return response.json();
};

export const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
};

export default function ProductFilterSystem() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Search states for each filter section
  const [categorySearch, setCategorySearch] = useState("");
  const [subCategorySearch, setSubCategorySearch] = useState("");
  const [childCategorySearch, setChildCategorySearch] = useState("");
  const [brandSearch, setBrandSearch] = useState("");

  // Collapse/expand states for filter sections
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(false);
  const [isSubCategoryExpanded, setIsSubCategoryExpanded] = useState(false);
  const [isChildCategoryExpanded, setIsChildCategoryExpanded] = useState(false);
  const [isBrandExpanded, setIsBrandExpanded] = useState(false);
  const [isPriceExpanded, setIsPriceExpanded] = useState(false);
  const [expandedExtraFields, setExpandedExtraFields] = useState<Set<string>>(
    new Set()
  );

  // Loading progress state
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Track if this is the initial load
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const toggleExtraField = (fieldTitle: string) => {
    const newExpanded = new Set(expandedExtraFields);
    if (newExpanded.has(fieldTitle)) {
      newExpanded.delete(fieldTitle);
    } else {
      newExpanded.add(fieldTitle);
    }
    setExpandedExtraFields(newExpanded);
  };

  // Get current filters from URL (using slugs with double hyphens)
  const selectedCategorySlugs =
    searchParams.get("categories")?.split("--").filter(Boolean) || [];
  const selectedSubCategorySlugs =
    searchParams.get("subCategories")?.split("--").filter(Boolean) || [];
  const selectedChildCategorySlugs =
    searchParams.get("childCategories")?.split("--").filter(Boolean) || [];
  const selectedBrandSlugs =
    searchParams.get("brands")?.split("--").filter(Boolean) || [];

  // Get price range from URL
  const urlMinPrice = searchParams.get("minPrice");
  const urlMaxPrice = searchParams.get("maxPrice");

  // Local state for price range slider
  const [localPriceRange, setLocalPriceRange] = useState<[number, number]>([
    0, 100000,
  ]);

  // Get extra filters from URL
  const extraFilters = useMemo(() => {
    const filters: Record<string, string | string[]> = {};
    for (const [key, value] of searchParams.entries()) {
      if (
        ![
          "categories",
          "subCategories",
          "childCategories",
          "brands",
          "minPrice",
          "maxPrice",
        ].includes(key)
      ) {
        if (value.includes("--")) {
          filters[key] = value.split("--").filter(Boolean);
        } else {
          filters[key] = value;
        }
      }
    }
    return filters;
  }, [searchParams]);

  // Build query URL for SWR
  const queryUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedCategorySlugs.length > 0) {
      params.set("categories", selectedCategorySlugs.join("--"));
    }
    if (selectedSubCategorySlugs.length > 0) {
      params.set("subCategories", selectedSubCategorySlugs.join("--"));
    }
    if (selectedChildCategorySlugs.length > 0) {
      params.set("childCategories", selectedChildCategorySlugs.join("--"));
    }
    if (selectedBrandSlugs.length > 0) {
      params.set("brands", selectedBrandSlugs.join("--"));
    }

    // Add price range
    if (urlMinPrice) params.set("minPrice", urlMinPrice);
    if (urlMaxPrice) params.set("maxPrice", urlMaxPrice);

    // Add extra filters
    Object.entries(extraFilters).forEach(([key, value]) => {
      if (Array.isArray(value) && value.length > 0) {
        params.set(key, value.join("--"));
      } else if (typeof value === "string" && value) {
        params.set(key, value);
      }
    });

    return `/api/products?${params.toString()}`;
  }, [
    selectedCategorySlugs,
    selectedSubCategorySlugs,
    selectedChildCategorySlugs,
    extraFilters,
    urlMinPrice,
    urlMaxPrice,
    selectedBrandSlugs,
  ]);

  // Fetch data with SWR
  const { data, error, mutate, isLoading } = useSWR(queryUrl, fetcher, {
    keepPreviousData: true,
    revalidateOnFocus: false,
    dedupingInterval: 1000,
  });

  // Show loading only for initial load, not for filter changes
  const isInitialLoading = isLoading && !data;

  // Loading progress effect
  useEffect(() => {
    if (isLoading) {
      setLoadingProgress(0);
      const interval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      return () => clearInterval(interval);
    } else {
      setLoadingProgress(100);
      const timeout = setTimeout(() => {
        setLoadingProgress(0);
      }, 500);

      return () => clearTimeout(timeout);
    }
  }, [isLoading]);

  // Check if any filters are applied
  const hasActiveFilters = useMemo(() => {
    return (
      selectedCategorySlugs.length > 0 ||
      selectedSubCategorySlugs.length > 0 ||
      selectedChildCategorySlugs.length > 0 ||
      selectedBrandSlugs.length > 0 ||
      urlMinPrice ||
      urlMaxPrice ||
      Object.keys(extraFilters).length > 0
    );
  }, [
    selectedCategorySlugs,
    selectedSubCategorySlugs,
    selectedChildCategorySlugs,
    selectedBrandSlugs,
    urlMinPrice,
    urlMaxPrice,
    extraFilters,
  ]);

  // Track initial load completion
  useEffect(() => {
    if (data && isInitialLoad) {
      setIsInitialLoad(false);
    }
  }, [data, isInitialLoad]);

  // Scroll to filter section when filters are applied (but not on initial load)
  useEffect(() => {
    if (hasActiveFilters && !isInitialLoading && !isInitialLoad) {
      const filterSection = document.getElementById("product-filters");
      if (filterSection) {
        setTimeout(() => {
          filterSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }, [hasActiveFilters, isInitialLoading, isInitialLoad]);

  // Update local price range when data changes
  useMemo(() => {
    if (data?.priceRange && !isLoading) {
      const minPrice = urlMinPrice
        ? Number.parseInt(urlMinPrice)
        : data.priceRange.min;
      const maxPrice = urlMaxPrice
        ? Number.parseInt(urlMaxPrice)
        : data.priceRange.max;
      setLocalPriceRange([minPrice, maxPrice]);
    }
  }, [data?.priceRange, urlMinPrice, urlMaxPrice, isLoading]);

  // Get available options based on current selections
  const availableSubCategories = useMemo(() => {
    if (!data) return [];
    if (selectedCategorySlugs.length === 0) return data.subCategories;

    // Get category IDs from selected slugs
    const selectedCategoryIds = selectedCategorySlugs
      .map((slug) => data.categories.find((cat) => cat.slug === slug)?._id)
      .filter(Boolean) as string[];

    return data.subCategories.filter((sub) =>
      selectedCategoryIds.includes(sub.parentCategoryId)
    );
  }, [data, selectedCategorySlugs]);

  const availableChildCategories = useMemo(() => {
    if (!data) return [];
    if (
      selectedCategorySlugs.length === 0 &&
      selectedSubCategorySlugs.length === 0
    ) {
      return data.childCategories;
    }

    let availableSubCategoryIds: string[] = [];
    if (selectedSubCategorySlugs.length > 0) {
      // If subcategories are selected, use those
      availableSubCategoryIds = selectedSubCategorySlugs
        .map((slug) => data.subCategories.find((sub) => sub.slug === slug)?._id)
        .filter(Boolean) as string[];
    } else if (selectedCategorySlugs.length > 0) {
      // If only categories are selected, get all subcategories under those categories
      const selectedCategoryIds = selectedCategorySlugs
        .map((slug) => data.categories.find((cat) => cat.slug === slug)?._id)
        .filter(Boolean) as string[];

      availableSubCategoryIds = data.subCategories
        .filter((sub) => selectedCategoryIds.includes(sub.parentCategoryId))
        .map((sub) => sub._id);
    }

    return data.childCategories.filter((child) =>
      availableSubCategoryIds.includes(child.parentSubCategoryId)
    );
  }, [data, selectedCategorySlugs, selectedSubCategorySlugs]);

  const availableExtraFields = useMemo(() => {
    if (!data) return [];

    const fieldsMap = new Map<string, ExtraField>();
    let childCategoriesToConsider: ChildCategoryData[] = [];

    if (selectedChildCategorySlugs.length > 0) {
      // If child categories are selected, use only those
      childCategoriesToConsider = data.childCategories.filter((child) =>
        selectedChildCategorySlugs.includes(child.slug)
      );
    } else {
      // Use available child categories based on other selections
      childCategoriesToConsider = availableChildCategories;
    }

    childCategoriesToConsider.forEach((child) => {
      child.extraFields.forEach((field) => {
        if (!fieldsMap.has(field.title)) {
          fieldsMap.set(field.title, field);
        } else {
          // Merge options if field exists
          const existing = fieldsMap.get(field.title)!;
          const mergedOptions = [
            ...new Set([...existing.options, ...field.options]),
          ];
          fieldsMap.set(field.title, {
            ...existing,
            options: mergedOptions,
          });
        }
      });
    });

    return Array.from(fieldsMap.values());
  }, [data, selectedChildCategorySlugs, availableChildCategories]);

  // Filtered options based on search
  const filteredCategories = useMemo(() => {
    return (
      data?.categories
        ?.filter((category) => (data?.categoryCounts?.[category.slug] || 0) > 0)
        .filter((category) =>
          category.title.toLowerCase().includes(categorySearch.toLowerCase())
        ) || []
    );
  }, [data?.categories, data?.categoryCounts, categorySearch]);

  const filteredSubCategories = useMemo(() => {
    return availableSubCategories
      .filter((subCategory) => {
        const count = data?.subCategoryCounts?.[subCategory.slug] || 0;
        return count > 0;
      })
      .filter((subCategory) =>
        subCategory.title
          .toLowerCase()
          .includes(subCategorySearch.toLowerCase())
      );
  }, [availableSubCategories, data?.subCategoryCounts, subCategorySearch]);

  const filteredChildCategories = useMemo(() => {
    return availableChildCategories
      .filter((childCategory) => {
        const count = data?.childCategoryCounts?.[childCategory.slug] || 0;
        return count > 0;
      })
      .filter((childCategory) =>
        childCategory.title
          .toLowerCase()
          .includes(childCategorySearch.toLowerCase())
      );
  }, [
    availableChildCategories,
    data?.childCategoryCounts,
    childCategorySearch,
  ]);

  const filteredBrands = useMemo(() => {
    return (
      data?.brands
        ?.filter((brand) => (data?.brandCounts?.[brand.slug] || 0) > 0)
        .filter((brand) =>
          brand.title.toLowerCase().includes(brandSearch.toLowerCase())
        ) || []
    );
  }, [data?.brands, data?.brandCounts, brandSearch]);

  // Check if sections have any items with counts > 0
  const hasCategoriesWithCounts = useMemo(() => {
    return filteredCategories.length > 0;
  }, [filteredCategories]);

  const hasSubCategoriesWithCounts = useMemo(() => {
    return filteredSubCategories.length > 0;
  }, [filteredSubCategories]);

  const hasChildCategoriesWithCounts = useMemo(() => {
    return filteredChildCategories.length > 0;
  }, [filteredChildCategories]);

  const hasBrandsWithCounts = useMemo(() => {
    return filteredBrands.length > 0;
  }, [filteredBrands]);

  // Check if extra fields have any options with counts > 0
  const extraFieldsWithCounts = useMemo(() => {
    return availableExtraFields.filter((field) => {
      return field.options.some((option) => {
        const count = data?.counts?.[field.title]?.[option] || 0;
        return count > 0;
      });
    });
  }, [availableExtraFields, data?.counts]);

  // Update URL with new filters
  const updateFilters = useCallback(
    (newParams: Record<string, string | string[] | number | undefined>) => {
      const params = new URLSearchParams();
      Object.entries(newParams).forEach(([key, value]) => {
        if (Array.isArray(value) && value.length > 0) {
          params.set(key, value.join("--"));
        } else if (typeof value === "string" && value) {
          params.set(key, value);
        } else if (typeof value === "number") {
          params.set(key, value.toString());
        }
      });
      router.push(`/products?${params.toString()}`, { scroll: false });
    },
    [router]
  );

  const handleCategoryChange = (categorySlug: string, checked: boolean) => {
    const newCategorySlugs = checked
      ? [...selectedCategorySlugs, categorySlug]
      : selectedCategorySlugs.filter((c) => c !== categorySlug);

    updateFilters({
      categories: newCategorySlugs,
      subCategories: selectedSubCategorySlugs,
      childCategories: selectedChildCategorySlugs,
      brands: selectedBrandSlugs,
      minPrice: urlMinPrice ? Number.parseInt(urlMinPrice) : undefined,
      maxPrice: urlMaxPrice ? Number.parseInt(urlMaxPrice) : undefined,
      ...extraFilters,
    });
  };

  const handleSubCategoryChange = (
    subCategorySlug: string,
    checked: boolean
  ) => {
    const newSubCategorySlugs = checked
      ? [...selectedSubCategorySlugs, subCategorySlug]
      : selectedSubCategorySlugs.filter((sc) => sc !== subCategorySlug);

    updateFilters({
      categories: selectedCategorySlugs,
      subCategories: newSubCategorySlugs,
      childCategories: selectedChildCategorySlugs,
      brands: selectedBrandSlugs,
      minPrice: urlMinPrice ? Number.parseInt(urlMinPrice) : undefined,
      maxPrice: urlMaxPrice ? Number.parseInt(urlMaxPrice) : undefined,
      ...extraFilters,
    });
  };

  const handleChildCategoryChange = (
    childCategorySlug: string,
    checked: boolean
  ) => {
    const newChildCategorySlugs = checked
      ? [...selectedChildCategorySlugs, childCategorySlug]
      : selectedChildCategorySlugs.filter((cc) => cc !== childCategorySlug);

    updateFilters({
      categories: selectedCategorySlugs,
      subCategories: selectedSubCategorySlugs,
      childCategories: newChildCategorySlugs,
      brands: selectedBrandSlugs,
      minPrice: urlMinPrice ? Number.parseInt(urlMinPrice) : undefined,
      maxPrice: urlMaxPrice ? Number.parseInt(urlMaxPrice) : undefined,
      ...extraFilters,
    });
  };

  const handleBrandChange = (brandSlug: string, checked: boolean) => {
    const newBrandSlugs = checked
      ? [...selectedBrandSlugs, brandSlug]
      : selectedBrandSlugs.filter((b) => b !== brandSlug);

    updateFilters({
      categories: selectedCategorySlugs,
      subCategories: selectedSubCategorySlugs,
      childCategories: selectedChildCategorySlugs,
      brands: newBrandSlugs,
      minPrice: urlMinPrice ? Number.parseInt(urlMinPrice) : undefined,
      maxPrice: urlMaxPrice ? Number.parseInt(urlMaxPrice) : undefined,
      ...extraFilters,
    });
  };

  const handleExtraFieldChange = (
    fieldTitle: string,
    option: string,
    checked: boolean,
    fieldType: string
  ) => {
    const newExtraFilters = { ...extraFilters };

    if (fieldType === "multi-select") {
      // Ensure currentValues is always an array for multi-select fields
      let currentValues: string[] = [];
      const existingValue = newExtraFilters[fieldTitle];

      if (Array.isArray(existingValue)) {
        currentValues = existingValue;
      } else if (typeof existingValue === "string") {
        currentValues = [existingValue];
      }

      if (checked) {
        newExtraFilters[fieldTitle] = [...currentValues, option];
      } else {
        const filteredValues = currentValues.filter((v) => v !== option);
        if (filteredValues.length === 0) {
          delete newExtraFilters[fieldTitle];
        } else {
          newExtraFilters[fieldTitle] = filteredValues;
        }
      }
    } else {
      // Single select - toggle behavior
      if (newExtraFilters[fieldTitle] === option) {
        delete newExtraFilters[fieldTitle];
      } else {
        newExtraFilters[fieldTitle] = option;
      }
    }

    updateFilters({
      categories: selectedCategorySlugs,
      subCategories: selectedSubCategorySlugs,
      childCategories: selectedChildCategorySlugs,
      brands: selectedBrandSlugs,
      minPrice: urlMinPrice ? Number.parseInt(urlMinPrice) : undefined,
      maxPrice: urlMaxPrice ? Number.parseInt(urlMaxPrice) : undefined,
      ...newExtraFilters,
    });
  };

  const handlePriceRangeChange = (values: number[]) => {
    setLocalPriceRange([values[0], values[1]]);
  };

  const handlePriceRangeCommit = (values: number[]) => {
    const [minPrice, maxPrice] = values;
    const currentFilters: Record<
      string,
      string | string[] | number | undefined
    > = {
      categories: selectedCategorySlugs,
      subCategories: selectedSubCategorySlugs,
      childCategories: selectedChildCategorySlugs,
      brands: selectedBrandSlugs,
      ...extraFilters,
    };

    if (data?.priceRange) {
      if (minPrice > data.priceRange.min) {
        currentFilters.minPrice = minPrice;
      }
      if (maxPrice < data.priceRange.max) {
        currentFilters.maxPrice = maxPrice;
      }
    }

    updateFilters(currentFilters);
  };

  const clearAllFilters = () => {
    router.push("/products", { scroll: false });
  };

  // Function to remove individual filters
  const removeFilter = (type: string, value: string) => {
    switch (type) {
      case "category":
        handleCategoryChange(value, false);
        break;
      case "subCategory":
        handleSubCategoryChange(value, false);
        break;
      case "childCategory":
        handleChildCategoryChange(value, false);
        break;
      case "brand":
        handleBrandChange(value, false);
        break;
      case "price":
        updateFilters({
          categories: selectedCategorySlugs,
          subCategories: selectedSubCategorySlugs,
          childCategories: selectedChildCategorySlugs,
          brands: selectedBrandSlugs,
          ...extraFilters,
        });
        break;
      default:
        // Handle extra fields
        const newExtraFilters = { ...extraFilters };
        const currentValue = newExtraFilters[type];

        if (Array.isArray(currentValue)) {
          const filteredValues = currentValue.filter((v) => v !== value);
          if (filteredValues.length === 0) {
            delete newExtraFilters[type];
          } else {
            newExtraFilters[type] = filteredValues;
          }
        } else {
          delete newExtraFilters[type];
        }

        updateFilters({
          categories: selectedCategorySlugs,
          subCategories: selectedSubCategorySlugs,
          childCategories: selectedChildCategorySlugs,
          brands: selectedBrandSlugs,
          minPrice: urlMinPrice ? Number.parseInt(urlMinPrice) : undefined,
          maxPrice: urlMaxPrice ? Number.parseInt(urlMaxPrice) : undefined,
          ...newExtraFilters,
        });
        break;
    }
  };

  // Get active filters for display
  const activeFilters = useMemo(() => {
    const filters: Array<{ type: string; value: string; label: string }> = [];

    // Add categories
    selectedCategorySlugs.forEach((slug) => {
      const category = data?.categories.find((cat) => cat.slug === slug);
      if (category) {
        filters.push({
          type: "category",
          value: slug,
          label: `Category: ${category.title}`,
        });
      }
    });

    // Add subcategories
    selectedSubCategorySlugs.forEach((slug) => {
      const subCategory = data?.subCategories.find((sub) => sub.slug === slug);
      if (subCategory) {
        filters.push({
          type: "subCategory",
          value: slug,
          label: `Sub Category: ${subCategory.title}`,
        });
      }
    });

    // Add child categories
    selectedChildCategorySlugs.forEach((slug) => {
      const childCategory = data?.childCategories.find(
        (child) => child.slug === slug
      );
      if (childCategory) {
        filters.push({
          type: "childCategory",
          value: slug,
          label: `Product Type: ${childCategory.title}`,
        });
      }
    });

    // Add brands
    selectedBrandSlugs.forEach((slug) => {
      const brand = data?.brands.find((brand) => brand.slug === slug);
      if (brand) {
        filters.push({
          type: "brand",
          value: slug,
          label: `Brand: ${brand.title}`,
        });
      }
    });

    // Add price range
    if (urlMinPrice || urlMaxPrice) {
      const minPrice = urlMinPrice
        ? Number.parseInt(urlMinPrice)
        : data?.priceRange?.min || 0;
      const maxPrice = urlMaxPrice
        ? Number.parseInt(urlMaxPrice)
        : data?.priceRange?.max || 0;

      filters.push({
        type: "price",
        value: "price",
        label: `Price: ${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`,
      });
    }

    // Add extra filters
    Object.entries(extraFilters).forEach(([key, value]) => {
      const fieldLabel =
        availableExtraFields.find((f) => f.title === key)?.label || key;

      if (Array.isArray(value)) {
        value.forEach((v) => {
          filters.push({ type: key, value: v, label: `${fieldLabel}: ${v}` });
        });
      } else if (value) {
        filters.push({
          type: key,
          value: value,
          label: `${fieldLabel}: ${value}`,
        });
      }
    });

    return filters;
  }, [
    selectedCategorySlugs,
    selectedSubCategorySlugs,
    selectedChildCategorySlugs,
    selectedBrandSlugs,
    urlMinPrice,
    urlMaxPrice,
    extraFilters,
    availableExtraFields,
    data?.priceRange,
    data?.categories,
    data?.brands,
    data?.subCategories,
    data?.childCategories,
  ]);

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 font-medium">Error loading products</p>
          <p className="text-red-500 text-sm mt-2">{error.message}</p>
          <button
            onClick={() => mutate()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="product-filters" className="container mx-auto px-4 py-8">
      {/* Horizontal Loading Bar */}
      {loadingProgress > 0 && loadingProgress < 100 && (
        <div className="">
          <Progress value={loadingProgress} className="h-1 rounded-none" />
        </div>
      )}

      {/* Active Filters Bar - Show as horizontal flex */}
      {hasActiveFilters && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <Label className="text-sm font-medium text-blue-900">
              Active Filters ({activeFilters.length})
            </Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Clear All Filters
            </Button>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {activeFilters.map((filter, index) => (
              <Badge
                key={`${filter.type}-${filter.value}-${index}`}
                variant="secondary"
                className="cursor-pointer hover:bg-red-100 whitespace-nowrap flex-shrink-0 bg-white border border-blue-300 text-blue-800 hover:border-red-300"
                onClick={() => removeFilter(filter.type, filter.value)}
              >
                {filter.label}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters
                  {isLoading && (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Price Range */}
              <Collapsible
                open={isPriceExpanded}
                onOpenChange={() => setIsPriceExpanded(!isPriceExpanded)}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded">
                  <Label className="font-medium cursor-pointer">
                    Price Range
                  </Label>
                  <div className="flex items-center gap-2">
                    {(urlMinPrice || urlMaxPrice) && (
                      <Badge variant="secondary" className="text-xs">
                        Custom
                      </Badge>
                    )}
                    {isPriceExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 pt-4">
                  <div className="px-2">
                    <Slider
                      value={localPriceRange}
                      onValueChange={handlePriceRangeChange}
                      max={data?.priceRange?.max || 100000}
                      min={data?.priceRange?.min || 0}
                      step={100}
                      className="w-full"
                      onValueCommit={handlePriceRangeCommit}
                    />
                    <div className="flex justify-between text-sm text-gray-600 mt-2">
                      <span>₹{localPriceRange[0].toLocaleString()}</span>
                      <span>₹{localPriceRange[1].toLocaleString()}</span>
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Categories - Only show if there are categories with counts > 0 */}
              {hasCategoriesWithCounts && (
                <Collapsible
                  open={isCategoryExpanded}
                  onOpenChange={() =>
                    setIsCategoryExpanded(!isCategoryExpanded)
                  }
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded">
                    <Label className="font-medium cursor-pointer">
                      Categories
                    </Label>
                    <div className="flex items-center gap-2">
                      {selectedCategorySlugs.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {selectedCategorySlugs.length}
                        </Badge>
                      )}
                      {isCategoryExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-4">
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-600" />
                      <Input
                        placeholder="Search categories..."
                        value={categorySearch}
                        onChange={(e) => setCategorySearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {filteredCategories.map((category) => (
                      <div
                        key={category._id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          className="border-gray-400 border-2"
                          id={`category-${category._id}`}
                          checked={selectedCategorySlugs.includes(
                            category.slug
                          )}
                          onCheckedChange={(checked) =>
                            handleCategoryChange(
                              category.slug,
                              checked as boolean
                            )
                          }
                        />
                        <Label
                          htmlFor={`category-${category._id}`}
                          className="text-sm cursor-pointer flex-1"
                        >
                          {category.title}
                        </Label>
                        <span className="text-xs text-gray-500">
                          ({data?.categoryCounts?.[category.slug] || 0})
                        </span>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* SubCategories - Only show if there are subcategories with counts > 0 */}
              {hasSubCategoriesWithCounts && (
                <Collapsible
                  open={isSubCategoryExpanded}
                  onOpenChange={() =>
                    setIsSubCategoryExpanded(!isSubCategoryExpanded)
                  }
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded">
                    <Label className="font-medium cursor-pointer">
                      Sub Categories
                    </Label>
                    <div className="flex items-center gap-2">
                      {selectedSubCategorySlugs.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {selectedSubCategorySlugs.length}
                        </Badge>
                      )}
                      {isSubCategoryExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-4">
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-600" />
                      <Input
                        placeholder="Search subcategories..."
                        value={subCategorySearch}
                        onChange={(e) => setSubCategorySearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {filteredSubCategories.map((subCategory) => (
                      <div
                        key={subCategory._id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          className="border-gray-400 border-2"
                          id={`subcategory-${subCategory._id}`}
                          checked={selectedSubCategorySlugs.includes(
                            subCategory.slug
                          )}
                          onCheckedChange={(checked) =>
                            handleSubCategoryChange(
                              subCategory.slug,
                              checked as boolean
                            )
                          }
                        />
                        <Label
                          htmlFor={`subcategory-${subCategory._id}`}
                          className="text-sm cursor-pointer flex-1"
                        >
                          {subCategory.title}
                        </Label>
                        <span className="text-xs text-gray-500">
                          ({data?.subCategoryCounts?.[subCategory.slug] || 0})
                        </span>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* Child Categories - Only show if there are child categories with counts > 0 */}
              {hasChildCategoriesWithCounts && (
                <Collapsible
                  open={isChildCategoryExpanded}
                  onOpenChange={() =>
                    setIsChildCategoryExpanded(!isChildCategoryExpanded)
                  }
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded">
                    <Label className="font-medium cursor-pointer">
                      Product Types
                    </Label>
                    <div className="flex items-center gap-2">
                      {selectedChildCategorySlugs.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {selectedChildCategorySlugs.length}
                        </Badge>
                      )}
                      {isChildCategoryExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-4">
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-600" />
                      <Input
                        placeholder="Search product types..."
                        value={childCategorySearch}
                        onChange={(e) => setChildCategorySearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {filteredChildCategories.map((childCategory) => (
                      <div
                        key={childCategory._id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          className="border-gray-400 border-2"
                          id={`childcategory-${childCategory._id}`}
                          checked={selectedChildCategorySlugs.includes(
                            childCategory.slug
                          )}
                          onCheckedChange={(checked) =>
                            handleChildCategoryChange(
                              childCategory.slug,
                              checked as boolean
                            )
                          }
                        />
                        <Label
                          htmlFor={`childcategory-${childCategory._id}`}
                          className="text-sm cursor-pointer flex-1"
                        >
                          {childCategory.title}
                        </Label>
                        <span className="text-xs text-gray-500">
                          (
                          {data?.childCategoryCounts?.[childCategory.slug] || 0}
                          )
                        </span>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* Brands - Only show if there are brands with counts > 0 */}
              {hasBrandsWithCounts && (
                <Collapsible
                  open={isBrandExpanded}
                  onOpenChange={() => setIsBrandExpanded(!isBrandExpanded)}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded">
                    <Label className="font-medium cursor-pointer">Brands</Label>
                    <div className="flex items-center gap-2">
                      {selectedBrandSlugs.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {selectedBrandSlugs.length}
                        </Badge>
                      )}
                      {isBrandExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-4">
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-600" />
                      <Input
                        placeholder="Search brands..."
                        value={brandSearch}
                        onChange={(e) => setBrandSearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {filteredBrands.map((brand) => (
                      <div
                        key={brand._id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          className="border-gray-400 border-2"
                          id={`brand-${brand._id}`}
                          checked={selectedBrandSlugs.includes(brand.slug)}
                          onCheckedChange={(checked) =>
                            handleBrandChange(brand.slug, checked as boolean)
                          }
                        />
                        <Label
                          htmlFor={`brand-${brand._id}`}
                          className="text-sm cursor-pointer flex-1"
                        >
                          {brand.title}
                        </Label>
                        <span className="text-xs text-gray-500">
                          ({data?.brandCounts?.[brand.slug] || 0})
                        </span>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* Extra Fields - Only show fields that have options with counts > 0 */}
              {extraFieldsWithCounts.map((field) => (
                <Collapsible
                  key={field.title}
                  open={expandedExtraFields.has(field.title)}
                  onOpenChange={() => toggleExtraField(field.title)}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded">
                    <Label className="font-medium cursor-pointer">
                      {field.label}
                    </Label>
                    <div className="flex items-center gap-2">
                      {extraFilters[field.title] && (
                        <Badge variant="secondary" className="text-xs">
                          {Array.isArray(extraFilters[field.title])
                            ? extraFilters[field.title].length
                            : 1}
                        </Badge>
                      )}
                      {expandedExtraFields.has(field.title) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-4">
                    {field.options
                      .filter((option) => {
                        const count =
                          data?.counts?.[field.title]?.[option] || 0;
                        return count > 0;
                      })
                      .map((option) => (
                        <div
                          key={option}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            className="border-gray-400 border-2"
                            id={`${field.title}-${option}`}
                            checked={(() => {
                              if (field.type === "multi-select") {
                                const currentValue = extraFilters[field.title];
                                if (Array.isArray(currentValue)) {
                                  return currentValue.includes(option);
                                } else if (typeof currentValue === "string") {
                                  return currentValue === option;
                                }
                                return false;
                              } else {
                                return extraFilters[field.title] === option;
                              }
                            })()}
                            onCheckedChange={(checked) =>
                              handleExtraFieldChange(
                                field.title,
                                option,
                                checked as boolean,
                                field.type
                              )
                            }
                          />
                          <Label
                            htmlFor={`${field.title}-${option}`}
                            className="text-sm cursor-pointer flex-1"
                          >
                            {option}
                          </Label>
                          <span className="text-xs text-gray-500">
                            ({data?.counts?.[field.title]?.[option] || 0})
                          </span>
                        </div>
                      ))}
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Filtered product display section Products Grid */}
        <ProductsSection data={data} />
      </div>
    </div>
  );
}
