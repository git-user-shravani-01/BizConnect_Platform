"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiSearch,
  FiPlus,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiDownload,
  FiFilter,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiImage,
  FiFolder,
  FiLock,
  FiMoreVertical,
  FiUpload,
  FiFileText,
  FiUsers,
  FiX,
  FiCheck,
  FiSliders,
} from "react-icons/fi";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
import {
  getBusinessGallery,
  createGalleryPhoto,
  deleteGalleryPhoto,
  deleteMultipleGalleryPhotos,
} from "@/services/galleryService";

const DEMO_PHOTOS = [
  {
    id: 1,
    title: "Our Store - Main View",
    type: "Store Photos",
    date: "24 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    title: "TV Section",
    type: "Store Photos",
    date: "24 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    title: "Latest Smartphones",
    type: "Products",
    date: "23 May 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    title: "Laptop Collection",
    type: "Products",
    date: "23 May 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    title: "Our Team",
    type: "Team",
    date: "22 May 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    title: "GST Certificate",
    type: "Documents",
    date: "20 May 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 7,
    title: "Store Front View",
    type: "Store Photos",
    date: "18 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 8,
    title: "Headphones",
    type: "Products",
    date: "18 May 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 9,
    title: "Accessories Section",
    type: "Store Photos",
    date: "17 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 10,
    title: "Delivery in Progress",
    type: "Store Photos",
    date: "16 May 2025",
    status: "Private",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 11,
    title: "Electronics Display",
    type: "Store Photos",
    date: "15 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 12,
    title: "Smart Accessories",
    type: "Products",
    date: "14 May 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 13,
    title: "Store Interior",
    type: "Store Photos",
    date: "13 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 14,
    title: "Team Meeting",
    type: "Team",
    date: "12 May 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 15,
    title: "Business Certificate",
    type: "Documents",
    date: "11 May 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 16,
    title: "Main Entrance",
    type: "Store Photos",
    date: "10 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 17,
    title: "Gaming Laptops",
    type: "Products",
    date: "09 May 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 18,
    title: "Customer Service Desk",
    type: "Store Photos",
    date: "08 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 19,
    title: "Mobile Display",
    type: "Products",
    date: "07 May 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 20,
    title: "Office Team",
    type: "Team",
    date: "06 May 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 21,
    title: "Invoice Document",
    type: "Documents",
    date: "05 May 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 22,
    title: "Product Shelves",
    type: "Store Photos",
    date: "04 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 23,
    title: "Wireless Headphones",
    type: "Products",
    date: "03 May 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 24,
    title: "Accessories Display",
    type: "Store Photos",
    date: "02 May 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 25,
    title: "Delivery Team",
    type: "Team",
    date: "01 May 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 26,
    title: "Electronics Counter",
    type: "Store Photos",
    date: "30 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 27,
    title: "Smart Watch",
    type: "Products",
    date: "29 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 28,
    title: "Certificate Display",
    type: "Documents",
    date: "28 April 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 29,
    title: "Store Lighting",
    type: "Store Photos",
    date: "27 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 30,
    title: "Computer Section",
    type: "Store Photos",
    date: "26 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 31,
    title: "Premium Smartphones",
    type: "Products",
    date: "25 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 32,
    title: "Sales Team",
    type: "Team",
    date: "24 April 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 33,
    title: "Office Documents",
    type: "Documents",
    date: "23 April 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 34,
    title: "Retail Floor",
    type: "Store Photos",
    date: "22 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 35,
    title: "Laptop Display",
    type: "Products",
    date: "21 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 36,
    title: "Customer Support",
    type: "Team",
    date: "20 April 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 37,
    title: "Earphones Collection",
    type: "Products",
    date: "19 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 38,
    title: "Front Counter",
    type: "Store Photos",
    date: "18 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 39,
    title: "Business License",
    type: "Documents",
    date: "17 April 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 40,
    title: "Product Wall",
    type: "Store Photos",
    date: "16 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 41,
    title: "New Phone Arrivals",
    type: "Products",
    date: "15 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 42,
    title: "Team Discussion",
    type: "Team",
    date: "14 April 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 43,
    title: "Warehouse",
    type: "Store Photos",
    date: "13 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 44,
    title: "Tablet Collection",
    type: "Products",
    date: "12 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 45,
    title: "Employee Group",
    type: "Team",
    date: "11 April 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 46,
    title: "Tax Document",
    type: "Documents",
    date: "10 April 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 47,
    title: "Shopping Area",
    type: "Store Photos",
    date: "09 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 48,
    title: "Wireless Audio",
    type: "Products",
    date: "08 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 49,
    title: "Store Showcase",
    type: "Store Photos",
    date: "07 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 50,
    title: "Team Training",
    type: "Team",
    date: "06 April 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 51,
    title: "Store Entrance",
    type: "Store Photos",
    date: "05 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 52,
    title: "Business Documents",
    type: "Documents",
    date: "04 April 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 53,
    title: "New Laptop Models",
    type: "Products",
    date: "03 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 54,
    title: "Customer Area",
    type: "Store Photos",
    date: "02 April 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 55,
    title: "Smartphone Accessories",
    type: "Products",
    date: "01 April 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 56,
    title: "Management Team",
    type: "Team",
    date: "31 March 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 57,
    title: "Store Display",
    type: "Store Photos",
    date: "30 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 58,
    title: "Premium Headphones",
    type: "Products",
    date: "29 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 59,
    title: "Registration Certificate",
    type: "Documents",
    date: "28 March 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 60,
    title: "Electronics Aisle",
    type: "Store Photos",
    date: "27 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 61,
    title: "Mobile Phone Section",
    type: "Store Photos",
    date: "26 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 62,
    title: "Laptop Accessories",
    type: "Products",
    date: "25 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 63,
    title: "Store Staff",
    type: "Team",
    date: "24 March 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 64,
    title: "GST Records",
    type: "Documents",
    date: "23 March 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 65,
    title: "Retail Display",
    type: "Store Photos",
    date: "22 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 66,
    title: "Bluetooth Headsets",
    type: "Products",
    date: "21 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 67,
    title: "Delivery Counter",
    type: "Store Photos",
    date: "20 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 68,
    title: "Team Celebration",
    type: "Team",
    date: "19 March 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 69,
    title: "Store License",
    type: "Documents",
    date: "18 March 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 70,
    title: "Smart Devices",
    type: "Products",
    date: "17 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 71,
    title: "Main Sales Floor",
    type: "Store Photos",
    date: "16 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 72,
    title: "New Smartphones",
    type: "Products",
    date: "15 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 73,
    title: "Office Meeting",
    type: "Team",
    date: "14 March 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 74,
    title: "Company Certificate",
    type: "Documents",
    date: "13 March 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 75,
    title: "Store Windows",
    type: "Store Photos",
    date: "12 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 76,
    title: "Gaming Accessories",
    type: "Products",
    date: "11 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 77,
    title: "Customer Lounge",
    type: "Store Photos",
    date: "10 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 78,
    title: "Laptop Showcase",
    type: "Products",
    date: "09 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 79,
    title: "Staff Training",
    type: "Team",
    date: "08 March 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 80,
    title: "Business Papers",
    type: "Documents",
    date: "07 March 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 81,
    title: "Store Reception",
    type: "Store Photos",
    date: "06 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 82,
    title: "Wireless Earbuds",
    type: "Products",
    date: "05 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 83,
    title: "Team Workspace",
    type: "Team",
    date: "04 March 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 84,
    title: "Store Interior View",
    type: "Store Photos",
    date: "03 March 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 85,
    title: "Smartphone Collection",
    type: "Products",
    date: "02 March 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 86,
    title: "Registration Papers",
    type: "Documents",
    date: "01 March 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 87,
    title: "Product Storage",
    type: "Store Photos",
    date: "28 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 88,
    title: "Tablet Display",
    type: "Products",
    date: "27 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 89,
    title: "Sales Department",
    type: "Team",
    date: "26 February 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 90,
    title: "Store Counter",
    type: "Store Photos",
    date: "25 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 91,
    title: "Premium Laptop",
    type: "Products",
    date: "24 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 92,
    title: "Company Team",
    type: "Team",
    date: "23 February 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 93,
    title: "GST Records",
    type: "Documents",
    date: "22 February 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 94,
    title: "Store Aisle",
    type: "Store Photos",
    date: "21 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 95,
    title: "Headphone Collection",
    type: "Products",
    date: "20 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 96,
    title: "Main Store View",
    type: "Store Photos",
    date: "19 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 97,
    title: "Mobile Accessories",
    type: "Products",
    date: "18 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 98,
    title: "Team Workshop",
    type: "Team",
    date: "17 February 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 99,
    title: "Business Registration",
    type: "Documents",
    date: "16 February 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 100,
    title: "Product Display Area",
    type: "Store Photos",
    date: "15 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 101,
    title: "Latest Mobile Range",
    type: "Products",
    date: "14 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 102,
    title: "Customer Service Team",
    type: "Team",
    date: "13 February 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 103,
    title: "Warehouse Delivery",
    type: "Store Photos",
    date: "12 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 104,
    title: "Computer Collection",
    type: "Products",
    date: "11 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 105,
    title: "Team Photo",
    type: "Team",
    date: "10 February 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 106,
    title: "Tax Certificate",
    type: "Documents",
    date: "09 February 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 107,
    title: "Retail Store View",
    type: "Store Photos",
    date: "08 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 108,
    title: "Wireless Headset",
    type: "Products",
    date: "07 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 109,
    title: "Store Showcase",
    type: "Store Photos",
    date: "06 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 110,
    title: "Smart Gadget Collection",
    type: "Products",
    date: "05 February 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 111,
    title: "Front Store View",
    type: "Store Photos",
    date: "04 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 112,
    title: "Employee Meeting",
    type: "Team",
    date: "03 February 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 113,
    title: "Company Documents",
    type: "Documents",
    date: "02 February 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 114,
    title: "Mobile Display Wall",
    type: "Store Photos",
    date: "01 February 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 115,
    title: "New Laptop Arrival",
    type: "Products",
    date: "31 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 116,
    title: "Sales Staff",
    type: "Team",
    date: "30 January 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 117,
    title: "Delivery Section",
    type: "Store Photos",
    date: "29 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 118,
    title: "Premium Earphones",
    type: "Products",
    date: "28 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 119,
    title: "Store Reception",
    type: "Store Photos",
    date: "27 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 120,
    title: "Business License",
    type: "Documents",
    date: "26 January 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 121,
    title: "Electronics Section",
    type: "Store Photos",
    date: "25 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 122,
    title: "Latest Smartphones",
    type: "Products",
    date: "24 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 123,
    title: "Management Meeting",
    type: "Team",
    date: "23 January 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 124,
    title: "Store Certificate",
    type: "Documents",
    date: "22 January 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 125,
    title: "Product Shelves",
    type: "Store Photos",
    date: "21 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 126,
    title: "Smart Accessories",
    type: "Products",
    date: "20 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 127,
    title: "Team Collaboration",
    type: "Team",
    date: "19 January 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 128,
    title: "Warehouse Stock",
    type: "Store Photos",
    date: "18 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 129,
    title: "Headphone Display",
    type: "Products",
    date: "17 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 130,
    title: "Store Interior",
    type: "Store Photos",
    date: "16 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 131,
    title: "Laptop Collection",
    type: "Products",
    date: "15 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 132,
    title: "Store Team",
    type: "Team",
    date: "14 January 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 133,
    title: "Tax Papers",
    type: "Documents",
    date: "13 January 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 134,
    title: "Main Shopping Area",
    type: "Store Photos",
    date: "12 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 135,
    title: "Mobile Collection",
    type: "Products",
    date: "11 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 136,
    title: "Team Portrait",
    type: "Team",
    date: "10 January 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 137,
    title: "Business Registration",
    type: "Documents",
    date: "09 January 2025",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 138,
    title: "Store Front",
    type: "Store Photos",
    date: "08 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 139,
    title: "Audio Products",
    type: "Products",
    date: "07 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 140,
    title: "Electronics Wall",
    type: "Store Photos",
    date: "06 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 141,
    title: "Smart Device Collection",
    type: "Products",
    date: "05 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 142,
    title: "Staff Meeting",
    type: "Team",
    date: "04 January 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 143,
    title: "Delivery Process",
    type: "Store Photos",
    date: "03 January 2025",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1586528116493-da8b5f6d8e0d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 144,
    title: "Laptop Display",
    type: "Products",
    date: "02 January 2025",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 145,
    title: "Store Team Group",
    type: "Team",
    date: "01 January 2025",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 146,
    title: "Company Certificate",
    type: "Documents",
    date: "31 December 2024",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 147,
    title: "Store Showcase",
    type: "Store Photos",
    date: "30 December 2024",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 148,
    title: "Smartphone Display",
    type: "Products",
    date: "29 December 2024",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 149,
    title: "Store Interior View",
    type: "Store Photos",
    date: "28 December 2024",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 150,
    title: "Business Team",
    type: "Team",
    date: "27 December 2024",
    status: "Public",
    album: "Team",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },

  {
    id: 151,
    title: "Document Archive",
    type: "Documents",
    date: "26 December 2024",
    status: "Private",
    album: "Certificates & Documents",
    image:
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 152,
    title: "Product Section",
    type: "Store Photos",
    date: "25 December 2024",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 153,
    title: "Headphone Collection",
    type: "Products",
    date: "24 December 2024",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 154,
    title: "Electronics Display",
    type: "Store Photos",
    date: "23 December 2024",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 155,
    title: "Smart Accessories",
    type: "Products",
    date: "22 December 2024",
    status: "Public",
    album: "Products",
    image:
      "https://images.unsplash.com/photo-1601524909162-ae8725290836?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 156,
    title: "Final Store View",
    type: "Store Photos",
    date: "21 December 2024",
    status: "Public",
    album: "Store Photos",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  },
];

const TABS = [
  "All Photos",
  "Albums",
  "Store Photos",
  "Products",
  "Team",
  "Certificates & Documents",
];

const TYPE_OPTIONS = [
  "All Types",
  "Store Photos",
  "Products",
  "Team",
  "Documents",
];

const STATUS_OPTIONS = ["All Status", "Public", "Private"];

export default function GalleryPage() {
  const [photos, setPhotos] = useState(DEMO_PHOTOS);
  const [activeTab, setActiveTab] = useState("All Photos");

  const [search, setSearch] = useState("");
  const [albumFilter, setAlbumFilter] = useState("All Albums");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sortBy, setSortBy] = useState("Newest");

  const [page, setPage] = useState(1);
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAlbumModal, setShowAlbumModal] = useState(false);

const [albumName, setAlbumName] = useState("");
const [uploadFiles, setUploadFiles] = useState([]);

const fileInputRef = useRef(null);

const ITEMS_PER_PAGE = 12;

const [uploading, setUploading] = useState(false);
const [galleryLoading, setGalleryLoading] = useState(false);
const [galleryError, setGalleryError] = useState("");
 const albums = useMemo(() => {
   const uniqueAlbums = [
     ...new Set(photos.map((photo) => photo.album).filter(Boolean)),
   ];

   return ["All Albums", ...uniqueAlbums];
 }, [photos]);

  const filteredPhotos = useMemo(() => {
    let result = [...photos];

    if (activeTab !== "All Photos" && activeTab !== "Albums") {
      const tabType =
        activeTab === "Certificates & Documents" ? "Documents" : activeTab;

      result = result.filter((photo) => photo.type === tabType);
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter(
        (photo) =>
          String(photo.title || "")
            .toLowerCase()
            .includes(query) ||
          String(photo.type || "")
            .toLowerCase()
            .includes(query) ||
          String(photo.album || "")
            .toLowerCase()
            .includes(query),
      );
    }

    if (albumFilter !== "All Albums") {
      result = result.filter((photo) => photo.album === albumFilter);
    }

    if (typeFilter !== "All Types") {
      result = result.filter((photo) => photo.type === typeFilter);
    }

    if (statusFilter !== "All Status") {
      result = result.filter((photo) => photo.status === statusFilter);
    }

    if (sortBy === "Oldest") {
      result.reverse();
    }

    if (sortBy === "Name A-Z") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    if (sortBy === "Name Z-A") {
      result.sort((a, b) => b.title.localeCompare(a.title));
    }

    return result;
  }, [
    photos,
    activeTab,
    search,
    albumFilter,
    typeFilter,
    statusFilter,
    sortBy,
  ]);

  const photosPerPage = ITEMS_PER_PAGE;

  const totalPages = Math.max(
    Math.ceil(filteredPhotos.length / photosPerPage),
    1,
  );

  const startIndex = (page - 1) * photosPerPage;
  const endIndex = startIndex + photosPerPage;

  const paginatedPhotos = filteredPhotos.slice(startIndex, endIndex);
  const visiblePhotos = paginatedPhotos;

  const publicCount = photos.filter(
    (photo) => photo.status === "Public",
  ).length;

  const privateCount = photos.filter(
    (photo) => photo.status === "Private",
  ).length;

  const allVisibleSelected =
    paginatedPhotos.length > 0 &&
    paginatedPhotos.every((photo) => selectedPhotos.includes(photo.id));

  const selectedCount = selectedPhotos.length;

  const resetFilters = () => {
    setSearch("");
    setAlbumFilter("All Albums");
    setTypeFilter("All Types");
    setStatusFilter("All Status");
    setSortBy("Newest");
    setPage(1);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
    setSelectedPhotos([]);
  };

  const handlePhotoSelect = (photoId) => {
    setSelectedPhotos((current) =>
      current.includes(photoId)
        ? current.filter((id) => id !== photoId)
        : [...current, photoId],
    );
  };

  const handleSelectAll = () => {
    const currentPageIds = paginatedPhotos.map((photo) => photo.id);

    if (allVisibleSelected) {
      setSelectedPhotos((current) =>
        current.filter((id) => !currentPageIds.includes(id)),
      );
    } else {
      setSelectedPhotos((current) => [
        ...new Set([...current, ...currentPageIds]),
      ]);
    }
  };

const handleDeleteSelected = async () => {
  if (!selectedPhotos.length) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete ${selectedPhotos.length} selected photo(s)?`,
  );

  if (!confirmed) return;

  try {
    const selectedRecords = photos.filter((photo) =>
      selectedPhotos.includes(photo.id),
    );

    const databaseIds = selectedRecords
      .filter(
        (photo) =>
          photo.isPersisted &&
          typeof photo.id === "string" &&
          /^[0-9a-fA-F]{24}$/.test(photo.id),
      )
      .map((photo) => photo.id);

    // Delete only photos that actually exist in MongoDB.
    if (databaseIds.length > 0) {
      await deleteMultipleGalleryPhotos(databaseIds);
    }

    // Remove the selected photos from the UI.
    setPhotos((current) =>
      current.filter((photo) => !selectedPhotos.includes(photo.id)),
    );

    setSelectedPhotos([]);

    setPage((currentPage) => {
      const remainingPhotos = Math.max(
        photos.length - selectedPhotos.length,
        0,
      );

      return Math.min(
        currentPage,
        Math.max(Math.ceil(remainingPhotos / photosPerPage), 1),
      );
    });

    alert("Selected photos deleted successfully.");
  } catch (error) {
    console.error("Delete Selected Photos Error:", error);
    alert(error.message || "Unable to delete selected photos.");
  }
};

  const handleDeletePhoto = async (id) => {
    const photo = photos.find((item) => item.id === id);

    if (!photo) return;

    const confirmed = window.confirm(`Delete "${photo.title}"?`);
    if (!confirmed) return;

    try {
      if (photo.isPersisted) {
        await deleteGalleryPhoto(photo.id);
      }

      setPhotos((previous) => previous.filter((item) => item.id !== id));
      setSelectedPhotos((previous) => previous.filter((item) => item !== id));

      alert("Photo deleted successfully.");
    } catch (error) {
      console.error("Delete Photo Error:", error);
      alert(error.message || "Unable to delete photo.");
    }
  };

  const handleDownload = (photo) => {
    const link = document.createElement("a");

    link.href = photo.image;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleEditPhoto = (photo) => {
    const newTitle = window.prompt("Edit photo title:", photo.title);

    if (!newTitle || !newTitle.trim()) return;

    setPhotos((previous) =>
      previous.map((item) =>
        item.id === photo.id
          ? {
              ...item,
              title: newTitle.trim(),
            }
          : item,
      ),
    );
  };
  const handleFilesSelected = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    setUploadFiles(files);
  };

  const mapGalleryPhoto = (photo) => ({
    ...photo,
    id: photo._id,
    title: photo.name || "Untitled Photo",
    type:
      photo.album === "Certificates & Documents"
        ? "Documents"
        : photo.album || "Store Photos",
    date: photo.createdAt
      ? new Date(photo.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "",
    status:
      String(photo.visibility || "public").toLowerCase() === "private"
        ? "Private"
        : "Public",
    album: photo.album || "General",
    image: photo.image,
    isPersisted: true,
  });

  useEffect(() => {
    let cancelled = false;

    const loadGallery = async () => {
      try {
        setGalleryLoading(true);
        setGalleryError("");

        const result = await getBusinessGallery();

        if (!result?.success) {
          throw new Error(result?.message || "Unable to load gallery.");
        }

        const databasePhotos = (result.data || []).map(mapGalleryPhoto);

        if (!cancelled) {
          setPhotos(databasePhotos.length ? databasePhotos : DEMO_PHOTOS);
          setSelectedPhotos([]);
          setPage(1);
        }
      } catch (error) {
        console.error("Gallery Load Error:", error);

        if (!cancelled) {
          setGalleryError(error.message || "Unable to load gallery.");
          setPhotos(DEMO_PHOTOS);
        }
      } finally {
        if (!cancelled) {
          setGalleryLoading(false);
        }
      }
    };

    loadGallery();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleUploadPhotos = async () => {
    if (!uploadFiles.length) {
      alert("Please select at least one photo.");
      return;
    }

    try {
      setUploading(true);

      for (const file of uploadFiles) {
        const imageData = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => resolve(reader.result);
          reader.onerror = () =>
            reject(new Error(`Unable to read ${file.name}`));

          reader.readAsDataURL(file);
        });

        await createGalleryPhoto({
          name: file.name.replace(/\.[^/.]+$/, ""),
          image: imageData,
          album: "General",
          visibility: "public",
          size: file.size,
        });
      }

      const result = await getBusinessGallery();

      if (!result?.success) {
        throw new Error(result?.message || "Unable to reload gallery.");
      }

      setPhotos((result.data || []).map(mapGalleryPhoto));
      setSelectedPhotos([]);
      setUploadFiles([]);
      setShowUploadModal(false);
      setPage(1);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      alert("Photos uploaded successfully.");
    } catch (error) {
      console.error("Gallery Upload Error:", error);
      alert(error.message || "Unable to upload photos.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateAlbum = () => {
    const trimmedName = albumName.trim();

    if (!trimmedName) {
      alert("Please enter an album name.");
      return;
    }

    if (albums.includes(trimmedName)) {
      alert("That album already exists.");
      return;
    }

    setAlbumName("");
    setShowAlbumModal(false);
    alert(
      `Album "${trimmedName}" created successfully. It will be available for future gallery uploads.`,
    );
  };

  return (
    <DashboardLayout>
      <div className="gallery-page">
        {/* PAGE HEADER */}
        <div className="gallery-heading-row">
          <div>
            <h1>Gallery</h1>
            <p>
              Add, edit and manage photos of your business, products, team and
              store.
            </p>
          </div>

          <div className="gallery-heading-actions">
            <button
              type="button"
              className="outline-button"
              onClick={() => setShowAlbumModal(true)}
            >
              <FiFolder size={18} />
              Create Album
            </button>

            <button
              type="button"
              className="green-button"
              onClick={() => setShowUploadModal(true)}
              disabled={uploading}
            >
              <FiUpload size={17} />

              {uploading ? "Uploading..." : "Upload Photos"}
            </button>
          </div>
        </div>

        {/* STAT CARDS */}
        <div className="gallery-stats">
          <div className="gallery-stat-card photo-stat">
            <div className="stat-circle green-circle">
              <FiImage size={29} />
            </div>

            <div>
              <span>Total Photos</span>
              <strong>{photos.length}</strong>
              <small>Across all albums</small>
            </div>
          </div>

          <div className="gallery-stat-card album-stat">
            <div className="stat-circle blue-circle">
              <FiFolder size={29} />
            </div>

            <div>
              <span>Total Albums</span>
              <strong>{Math.max(albums.length - 1, 0)}</strong>
              <small>Organized albums</small>
            </div>
          </div>

          <div className="gallery-stat-card public-stat">
            <div className="stat-circle orange-circle">
              <FiEye size={29} />
            </div>

            <div>
              <span>Public Photos</span>
              <strong>{publicCount}</strong>
              <small>Visible to customers</small>
            </div>
          </div>

          <div className="gallery-stat-card private-stat">
            <div className="stat-circle purple-circle">
              <FiLock size={29} />
            </div>

            <div>
              <span>Private Photos</span>
              <strong>{privateCount}</strong>
              <small>Not visible to customers</small>
            </div>
          </div>
        </div>

        {/* MAIN GALLERY CARD */}
        <div className="gallery-card">
          {galleryLoading && (
            <div className="gallery-loading">Loading gallery...</div>
          )}

          {galleryError && !galleryLoading && (
            <div className="gallery-error">{galleryError}</div>
          )}

          {/* TABS */}
          <div className="gallery-tabs">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={activeTab === tab ? "active" : ""}
                onClick={() => handleTabChange(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* FILTER BAR */}
          <div className="gallery-filter-row">
            <div className="gallery-search">
              <FiSearch size={18} />

              <input
                type="text"
                value={search}
                placeholder="Search photos..."
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="gallery-select">
              <select
                value={albumFilter}
                onChange={(event) => {
                  setAlbumFilter(event.target.value);
                  setPage(1);
                }}
              >
                {albums.map((album) => (
                  <option key={album}>{album}</option>
                ))}
              </select>

              <FiChevronDown size={16} />
            </div>

            <div className="gallery-select">
              <select
                value={typeFilter}
                onChange={(event) => {
                  setTypeFilter(event.target.value);
                  setPage(1);
                }}
              >
                {TYPE_OPTIONS.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>

              <FiChevronDown size={16} />
            </div>

            <div className="gallery-select">
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPage(1);
                }}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>

              <FiChevronDown size={16} />
            </div>

            <button
              type="button"
              className="filter-button"
              onClick={resetFilters}
            >
              <FiFilter size={17} />
              More Filters
            </button>

            <div className="sort-wrapper">
              <button
                type="button"
                className="sort-button"
                onClick={() => {
                  setSortBy((current) => {
                    if (current === "Newest") return "Oldest";
                    if (current === "Oldest") return "Name A-Z";
                    if (current === "Name A-Z") return "Name Z-A";
                    return "Newest";
                  });
                }}
              >
                <FiSliders size={17} />
                Sort By
                <span>{sortBy}</span>
                <FiChevronDown size={15} />
              </button>
            </div>
          </div>

          {/* PHOTO GRID */}
          <div className="gallery-grid">
            {visiblePhotos.length === 0 ? (
              <div className="gallery-empty">
                <FiImage size={45} />
                <h3>No photos found</h3>
                <p>Try changing your filters or upload a new photo.</p>

                <button
                  type="button"
                  className="green-button"
                  onClick={() => setShowUploadModal(true)}
                >
                  <FiUpload size={17} />
                  Upload Photos
                </button>
              </div>
            ) : (
              visiblePhotos.map((photo) => {
                const selected = selectedPhotos.includes(photo.id);

                return (
                  <div
                    className={`photo-card ${
                      selectedPhotos.includes(photo.id) ? "selected" : ""
                    }`}
                    key={photo.id}
                  >
                    <div className="photo-image-wrapper">
                      <img
                        src={photo.image}
                        alt={photo.title}
                        className="photo-image"
                      />

                      <label className="photo-checkbox">
                        <input
                          type="checkbox"
                          checked={selectedPhotos.includes(photo.id)}
                          onChange={() => handlePhotoSelect(photo.id)}
                        />

                        <span>{selected && <FiCheck size={13} />}</span>
                      </label>

                      <button
                        type="button"
                        className="photo-more-button"
                        title="More"
                        onClick={() =>
                          alert(
                            `${photo.title}\n\nMore actions will be connected with backend later.`,
                          )
                        }
                      >
                        <FiMoreVertical size={19} />
                      </button>
                    </div>

                    <div className="photo-content">
                      <h3>{photo.title}</h3>

                      <p>
                        {photo.type}
                        <span>•</span>
                        {photo.date}
                      </p>

                      <div className="photo-bottom-row">
                        <span
                          className={`visibility-badge ${
                            photo.status === "Private" ? "private" : "public"
                          }`}
                        >
                          {photo.status}
                        </span>

                        <div className="photo-actions">
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => handleEditPhoto(photo)}
                          >
                            <FiEdit2 size={16} />
                          </button>

                          <button
                            type="button"
                            title="Download"
                            onClick={() => handleDownload(photo)}
                          >
                            <FiDownload size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            onClick={() => handleDeletePhoto(photo.id)}
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* BOTTOM ACTION BAR */}
          <div className="gallery-bottom-bar">
            <div className="selection-actions">
              <button
                type="button"
                className="select-all-button"
                onClick={handleSelectAll}
              >
                <span className="custom-check">
                  {allVisibleSelected && <FiCheck size={13} />}
                </span>
                Select All
              </button>

              <span className="selected-count">{selectedCount} selected</span>

              <button
                type="button"
                className="delete-selected-button"
                disabled={!selectedCount}
                onClick={handleDeleteSelected}
              >
                <FiTrash2 size={16} />
                Delete Selected
              </button>
            </div>

            <div className="pagination-area">
              <span>
                Showing {filteredPhotos.length === 0 ? 0 : startIndex + 1} to{" "}
                {Math.min(endIndex, filteredPhotos.length)} of{" "}
                {filteredPhotos.length} photos
              </span>

              <div className="pagination-buttons">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((current) => Math.max(current - 1, 1))}
                >
                  <FiChevronLeft size={17} />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((number) => (
                  <button
                    type="button"
                    key={number}
                    className={page === number ? "current" : ""}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(current + 1, totalPages))
                  }
                >
                  <FiChevronRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* UPLOAD MODAL */}
        {showUploadModal && (
          <div
            className="gallery-modal-overlay"
            onClick={() => setShowUploadModal(false)}
          >
            <div
              className="gallery-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="gallery-modal-header">
                <div>
                  <h2>Upload Photos</h2>
                  <p>Add photos to your business gallery.</p>
                </div>

                <button type="button" onClick={() => setShowUploadModal(false)}>
                  <FiX size={20} />
                </button>
              </div>

              <div
                className="upload-drop-zone"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="upload-icon">
                  <FiUpload size={28} />
                </div>

                <strong>Click to choose photos</strong>
                <span>PNG, JPG, JPEG or WEBP</span>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  multiple
                  onChange={handleFilesSelected}
                  hidden
                />
              </div>

              {uploadFiles.length > 0 && (
                <div className="selected-files">
                  <strong>{uploadFiles.length} photo(s) selected</strong>

                  {uploadFiles.map((file) => (
                    <span key={`${file.name}-${file.size}`}>
                      <FiImage size={14} />
                      {file.name}
                    </span>
                  ))}
                </div>
              )}

              <div className="gallery-modal-actions">
                <button
                  type="button"
                  className="modal-cancel-button"
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="green-button"
                  onClick={handleUploadPhotos}
                  disabled={uploading || uploadFiles.length === 0}
                >
                  <FiUpload size={17} />
                  Upload Photos
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CREATE ALBUM MODAL */}
        {showAlbumModal && (
          <div
            className="gallery-modal-overlay"
            onClick={() => setShowAlbumModal(false)}
          >
            <div
              className="gallery-modal small-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="gallery-modal-header">
                <div>
                  <h2>Create Album</h2>
                  <p>Organize your business photos into albums.</p>
                </div>

                <button type="button" onClick={() => setShowAlbumModal(false)}>
                  <FiX size={20} />
                </button>
              </div>

              <div className="album-form">
                <label>Album Name</label>

                <input
                  type="text"
                  value={albumName}
                  placeholder="e.g. Store Photos"
                  onChange={(event) => setAlbumName(event.target.value)}
                />
              </div>

              <div className="gallery-modal-actions">
                <button
                  type="button"
                  className="modal-cancel-button"
                  onClick={() => setShowAlbumModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="green-button"
                  onClick={handleCreateAlbum}
                >
                  <FiPlus size={17} />
                  Create Album
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        .gallery-page {
          padding: 28px 32px 34px;
          background: #ffffff;
          min-height: calc(100vh - 78px);
          color: #111827;
        }

        .gallery-heading-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 26px;
        }

        .gallery-heading-row h1 {
          margin: 0 0 5px;
          font-size: 27px;
          line-height: 1.2;
          font-weight: 700;
          color: #111827;
        }

        .gallery-heading-row p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
        }

        .gallery-heading-actions {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .outline-button,
        .green-button,
        .filter-button,
        .sort-button,
        .modal-cancel-button,
        .select-all-button,
        .delete-selected-button {
          border: 0;
          cursor: pointer;
          font-family: inherit;
        }

        .outline-button {
          min-height: 40px;
          padding: 0 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: 1px solid #b9ddcf;
          border-radius: 7px;
          background: #fff;
          color: #05633f;
          font-size: 13px;
          font-weight: 600;
        }

        .green-button {
          min-height: 40px;
          padding: 0 20px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border-radius: 7px;
          background: #05633f;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s ease;
        }

        .green-button:hover {
          background: #034f32;
        }

        .gallery-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 27px;
        }

        .gallery-stat-card {
          min-height: 112px;
          padding: 20px 18px;
          display: flex;
          align-items: center;
          gap: 20px;
          border: 1px solid #e6eaf0;
          border-radius: 9px;
          background: #fff;
        }

        .stat-circle {
          width: 70px;
          height: 70px;
          flex: 0 0 70px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .green-circle {
          background: #e1f4e9;
          color: #09945d;
        }

        .blue-circle {
          background: #e6efff;
          color: #2467e8;
        }

        .orange-circle {
          background: #fff0df;
          color: #f58a16;
        }

        .purple-circle {
          background: #f0e5ff;
          color: #7835d8;
        }

        .gallery-stat-card > div:last-child {
          display: flex;
          flex-direction: column;
        }

        .gallery-stat-card span {
          margin-bottom: 5px;
          color: #111827;
          font-size: 13px;
        }

        .gallery-stat-card strong {
          font-size: 25px;
          line-height: 1;
          margin-bottom: 7px;
          color: #111827;
        }

        .gallery-stat-card small {
          font-size: 12px;
        }

        .photo-stat small,
        .album-stat small {
          color: #008b4e;
        }

        .public-stat small {
          color: #f58a16;
        }

        .private-stat small {
          color: #7835d8;
        }

        .gallery-card {
          overflow: hidden;
          border: 1px solid #e4e8ed;
          border-radius: 8px;
          background: #fff;
        }

        .gallery-loading,
        .gallery-error {
          margin: 12px 10px 0;
          padding: 10px 12px;
          border-radius: 6px;
          font-size: 12px;
        }

        .gallery-loading {
          background: #f1f8f4;
          color: #08764a;
        }

        .gallery-error {
          background: #fff5f5;
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        .gallery-tabs {
          min-height: 45px;
          display: flex;
          align-items: stretch;
          padding: 0 12px;
          border-bottom: 1px solid #e5e9ef;
        }

        .gallery-tabs button {
          position: relative;
          padding: 0 18px;
          border: 0;
          background: transparent;
          color: #475569;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
        }

        .gallery-tabs button.active {
          color: #08764a;
          font-weight: 600;
        }

        .gallery-tabs button.active::after {
          content: "";
          position: absolute;
          left: 13px;
          right: 13px;
          bottom: 0;
          height: 2px;
          border-radius: 2px 2px 0 0;
          background: #07804f;
        }

        .gallery-filter-row {
          display: grid;
          grid-template-columns: 1.65fr 1fr 1fr 1fr auto auto;
          align-items: center;
          gap: 14px;
          padding: 19px 10px 21px;
        }

        .gallery-search,
        .gallery-select {
          height: 38px;
          border: 1px solid #dce2e9;
          border-radius: 6px;
          background: #fff;
        }

        .gallery-search {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 11px;
          color: #64748b;
        }

        .gallery-search input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          font-family: inherit;
          color: #111827;
          font-size: 12px;
        }

        .gallery-search input::placeholder {
          color: #64748b;
        }

        .gallery-select {
          position: relative;
          display: flex;
          align-items: center;
        }

        .gallery-select select {
          width: 100%;
          height: 100%;
          padding: 0 31px 0 11px;
          border: 0;
          outline: 0;
          appearance: none;
          background: transparent;
          color: #334155;
          font-family: inherit;
          font-size: 12px;
          cursor: pointer;
        }

        .gallery-select svg {
          position: absolute;
          right: 10px;
          pointer-events: none;
          color: #334155;
        }

        .filter-button,
        .sort-button {
          min-height: 38px;
          padding: 0 13px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 1px solid #b9ddcf;
          border-radius: 6px;
          background: #fff;
          color: #05633f;
          font-size: 12px;
          white-space: nowrap;
        }

        .sort-button {
          border-color: #dce2e9;
          color: #334155;
        }

        .sort-button span {
          color: #64748b;
          font-size: 11px;
        }

        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 18px;
          padding: 0 10px 20px;
        }

        .photo-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e0e5eb;
          border-radius: 7px;
          background: #fff;
          transition:
            transform 0.18s ease,
            box-shadow 0.18s ease,
            border-color 0.18s ease;
        }

        .photo-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 20px rgba(15, 23, 42, 0.08);
        }

        .photo-card.selected {
          border-color: #0b9b61;
          box-shadow: 0 0 0 1px #0b9b61;
        }

        .photo-image-wrapper {
          position: relative;
          height: 142px;
          overflow: hidden;
          background: #eef2f5;
        }

        .photo-image {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .photo-checkbox {
          position: absolute;
          top: 8px;
          left: 8px;
          width: 20px;
          height: 20px;
          cursor: pointer;
        }

        .photo-checkbox input {
          position: absolute;
          opacity: 0;
          pointer-events: none;
        }

        .photo-checkbox span {
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          background: #fff;
          border: 1px solid #d8dde4;
          color: #08764a;
        }

        .photo-checkbox input:checked + span {
          background: #fff;
          border-color: #08764a;
        }

        .photo-more-button {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 30px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 5px;
          background: rgba(20, 24, 28, 0.75);
          color: #fff;
          cursor: pointer;
        }

        .photo-content {
          padding: 9px 9px 8px;
        }

        .photo-content h3 {
          margin: 0 0 7px;
          overflow: hidden;
          color: #111827;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.2;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .photo-content > p {
          margin: 0 0 9px;
          display: flex;
          align-items: center;
          gap: 6px;
          color: #64748b;
          font-size: 10px;
          white-space: nowrap;
        }

        .photo-bottom-row {
          min-height: 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 7px;
        }

        .visibility-badge {
          display: inline-flex;
          align-items: center;
          min-height: 18px;
          padding: 0 7px;
          border-radius: 4px;
          font-size: 9px;
          font-weight: 600;
        }

        .visibility-badge.public {
          background: #e5f6ea;
          color: #087642;
        }

        .visibility-badge.private {
          background: #edf0f4;
          color: #475569;
        }

        .photo-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .photo-actions button {
          padding: 0;
          border: 0;
          background: transparent;
          color: #334155;
          cursor: pointer;
        }

        .photo-actions button:hover {
          color: #08764a;
        }

        .gallery-bottom-bar {
          min-height: 55px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 9px 10px;
          border-top: 1px solid #e5e9ef;
        }

        .selection-actions {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .select-all-button {
          height: 36px;
          padding: 0 11px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e0e5eb;
          border-radius: 6px;
          background: #fff;
          color: #334155;
          font-size: 11px;
        }

        .custom-check {
          width: 15px;
          height: 15px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #cbd5e1;
          border-radius: 3px;
          color: #08764a;
        }

        .selected-count {
          height: 36px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          border: 1px solid #e0e5eb;
          border-radius: 6px;
          color: #334155;
          font-size: 11px;
        }

        .delete-selected-button {
          height: 36px;
          padding: 0 13px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #ffb6b6;
          border-radius: 6px;
          background: #fff;
          color: #ef4444;
          font-size: 11px;
          font-weight: 600;
        }

        .delete-selected-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .pagination-area {
          display: flex;
          align-items: center;
          gap: 17px;
        }

        .pagination-area > span {
          color: #64748b;
          font-size: 11px;
          white-space: nowrap;
        }

        .pagination-buttons {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .pagination-buttons button {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e5eb;
          border-radius: 6px;
          background: #fff;
          color: #334155;
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
        }

        .pagination-buttons button.current {
          border-color: #b9ddcf;
          background: #e5f6ee;
          color: #08764a;
          font-weight: 600;
        }

        .pagination-buttons button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .pagination-dots {
          color: #64748b;
          font-size: 12px;
          padding: 0 2px;
        }

        .gallery-empty {
          grid-column: 1 / -1;
          min-height: 360px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #64748b;
        }

        .gallery-empty svg {
          margin-bottom: 14px;
          color: #94a3b8;
        }

        .gallery-empty h3 {
          margin: 0 0 7px;
          color: #111827;
          font-size: 18px;
        }

        .gallery-empty p {
          margin: 0 0 18px;
          font-size: 13px;
        }

        .gallery-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(15, 23, 42, 0.45);
        }

        .gallery-modal {
          width: min(520px, 100%);
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 25px 70px rgba(15, 23, 42, 0.25);
        }

        .small-modal {
          width: min(450px, 100%);
        }

        .gallery-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          padding: 22px;
          border-bottom: 1px solid #e5e7eb;
        }

        .gallery-modal-header h2 {
          margin: 0 0 5px;
          color: #111827;
          font-size: 19px;
        }

        .gallery-modal-header p {
          margin: 0;
          color: #64748b;
          font-size: 12px;
        }

        .gallery-modal-header > button {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 6px;
          background: #f1f5f9;
          color: #475569;
          cursor: pointer;
        }

        .upload-drop-zone {
          margin: 22px;
          padding: 35px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 2px dashed #b9ddcf;
          border-radius: 10px;
          background: #f7fcf9;
          cursor: pointer;
          text-align: center;
        }

        .upload-icon {
          width: 56px;
          height: 56px;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #e3f4eb;
          color: #08764a;
        }

        .upload-drop-zone strong {
          margin-bottom: 5px;
          color: #111827;
          font-size: 14px;
        }

        .upload-drop-zone span {
          color: #64748b;
          font-size: 11px;
        }

        .selected-files {
          max-height: 130px;
          overflow: auto;
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin: 0 22px 20px;
          padding: 11px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
        }

        .selected-files strong {
          color: #08764a;
          font-size: 11px;
        }

        .selected-files span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #475569;
          font-size: 11px;
        }

        .album-form {
          padding: 22px;
        }

        .album-form label {
          display: block;
          margin-bottom: 8px;
          color: #334155;
          font-size: 12px;
          font-weight: 600;
        }

        .album-form input {
          width: 100%;
          height: 42px;
          padding: 0 12px;
          border: 1px solid #dce2e9;
          border-radius: 6px;
          outline: 0;
          font-family: inherit;
          font-size: 13px;
        }

        .album-form input:focus {
          border-color: #08764a;
        }

        .gallery-modal-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 10px;
          padding: 16px 22px 20px;
          border-top: 1px solid #e5e7eb;
        }

        .modal-cancel-button {
          min-height: 40px;
          padding: 0 17px;
          border: 1px solid #dce2e9;
          border-radius: 6px;
          background: #fff;
          color: #475569;
          font-size: 12px;
        }

        @media (max-width: 1250px) {
          .gallery-filter-row {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .gallery-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }

        @media (max-width: 1050px) {
          .gallery-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .gallery-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .gallery-bottom-bar {
            align-items: flex-start;
            flex-direction: column;
          }

          .pagination-area {
            width: 100%;
            justify-content: space-between;
          }
        }

        @media (max-width: 800px) {
          .gallery-page {
            padding: 20px 15px 30px;
          }

          .gallery-heading-row {
            flex-direction: column;
          }

          .gallery-heading-actions {
            width: 100%;
          }

          .gallery-heading-actions button {
            flex: 1;
          }

          .gallery-tabs {
            overflow-x: auto;
          }

          .gallery-tabs button {
            flex: 0 0 auto;
            padding: 0 14px;
          }

          .gallery-filter-row {
            grid-template-columns: 1fr 1fr;
          }

          .gallery-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 560px) {
          .gallery-stats {
            grid-template-columns: 1fr;
          }

          .gallery-filter-row {
            grid-template-columns: 1fr;
          }

          .gallery-grid {
            grid-template-columns: 1fr;
          }

          .gallery-heading-actions {
            flex-direction: column;
          }

          .gallery-heading-actions button {
            width: 100%;
          }

          .selection-actions {
            width: 100%;
            flex-wrap: wrap;
          }

          .pagination-area {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
