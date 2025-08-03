"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, Star, Users, ShoppingBag, Award, ArrowRight } from "lucide-react"

const bannerSlides = [
  {
    id: 1,
    title: "Premium Electronics Collection",
    subtitle: "Discover the latest in technology",
    description: "From smartphones to laptops, find cutting-edge electronics with unbeatable prices and quality.",
    image: "/placeholder.svg?height=400&width=800",
    cta: "Shop Electronics",
    color: "from-blue-600 to-purple-700",
  },
  {
    id: 2,
    title: "Fashion Forward Styles",
    subtitle: "Trendy clothing for every occasion",
    description: "Explore our curated collection of fashion-forward clothing from top brands worldwide.",
    image: "/placeholder.svg?height=400&width=800",
    cta: "Browse Fashion",
    color: "from-pink-500 to-rose-600",
  },
  {
    id: 3,
    title: "Home & Furniture Essentials",
    subtitle: "Transform your living space",
    description: "Create your dream home with our premium furniture and home decor collection.",
    image: "/placeholder.svg?height=400&width=800",
    cta: "Shop Home",
    color: "from-green-500 to-teal-600",
  },
]

const stats = [
  { icon: Users, label: "Happy Customers", value: "50K+", color: "text-blue-600" },
  { icon: ShoppingBag, label: "Products Sold", value: "100K+", color: "text-green-600" },
  { icon: Award, label: "Awards Won", value: "25+", color: "text-purple-600" },
  { icon: Star, label: "Average Rating", value: "4.9", color: "text-yellow-600" },
]

export default function CompanyBanner() {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % bannerSlides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length)
  }

  const scrollToFilters = () => {
    const filtersSection = document.getElementById("product-filters")
    if (filtersSection) {
      filtersSection.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <div className="w-full">
      {/* Hero Banner Carousel */}
      <div className="relative h-[500px] overflow-hidden rounded-lg mb-8">
        {bannerSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-transform duration-500 ease-in-out ${
              index === currentSlide ? "translate-x-0" : index < currentSlide ? "-translate-x-full" : "translate-x-full"
            }`}
          >
            <div className={`h-full bg-gradient-to-r ${slide.color} relative`}>
              <div className="absolute inset-0 bg-black/20" />
              <div className="relative h-full flex items-center">
                <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                  <div className="text-white space-y-6">
                    <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                      {slide.subtitle}
                    </Badge>
                    <h1 className="text-4xl lg:text-6xl font-bold leading-tight">{slide.title}</h1>
                    <p className="text-lg lg:text-xl text-white/90 max-w-lg">{slide.description}</p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100" onClick={scrollToFilters}>
                        {slide.cta}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        className="border-white text-white hover:bg-white hover:text-gray-900 bg-transparent"
                      >
                        Learn More
                      </Button>
                    </div>
                  </div>
                  <div className="hidden lg:block">
                    <img
                      src={slide.image || "/placeholder.svg"}
                      alt={slide.title}
                      className="w-full h-80 object-cover rounded-lg shadow-2xl"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation Buttons */}
        <Button
          variant="outline"
          size="icon"
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 border-white/30 text-white hover:bg-white hover:text-gray-900"
          onClick={prevSlide}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 border-white/30 text-white hover:bg-white hover:text-gray-900"
          onClick={nextSlide}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>

        {/* Slide Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
          {bannerSlides.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentSlide ? "bg-white" : "bg-white/50"
              }`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </div>

      {/* Company Info Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* About Section */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold mb-4">About Our Company</h2>
            <p className="text-gray-600 mb-4">
              We are a leading e-commerce platform dedicated to providing high-quality products across multiple
              categories. From cutting-edge electronics to fashionable clothing and premium home furnishings, we curate
              the best products from trusted brands worldwide.
            </p>
            <p className="text-gray-600">
              Our mission is to make online shopping convenient, reliable, and enjoyable for customers everywhere. With
              our advanced filtering system, you can easily find exactly what you're looking for.
            </p>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold mb-4">Our Achievements</h3>
            <div className="space-y-4">
              {stats.map((stat, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg bg-gray-100 ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-lg">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="text-center">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">Wide Selection</h3>
            <p className="text-sm text-gray-600">Thousands of products across multiple categories to choose from</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">Quality Assured</h3>
            <p className="text-sm text-gray-600">All products are carefully vetted for quality and authenticity</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Star className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-semibold mb-2">Customer Satisfaction</h3>
            <p className="text-sm text-gray-600">Dedicated support team ensuring the best shopping experience</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
