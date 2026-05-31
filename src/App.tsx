import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react"; // Jika error, ganti ke "framer-motion"
import { Search, ShoppingBag, User, Menu, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { PRODUCTS, WHATSAPP_NUMBER, Product } from "./constants";
import { cn } from "./lib/utils";
import { FaInstagram, FaWhatsapp, FaFileContract, FaShieldAlt } from "react-icons/fa"
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

// --- Components ---

const Header = () => (
  <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      {/* Desktop Nav */}
      <nav className="hidden md:flex items-center space-x-6 text-[10px] font-bold uppercase tracking-widest text-gray-500">
        <Link to="/" className="hover:text-black transition-colors">Collections</Link>
        <Link to="/" className="hover:text-black transition-colors">Categories</Link>
        <Link to="/" className="hover:text-black transition-colors">Lookbook</Link>
        <Link to="/" className="hover:text-black transition-colors">Flagship</Link>
      </nav>

      {/* Mobile Menu Icon */}
      <button className="md:hidden" aria-label="Open Menu">
        <Menu className="w-5 h-5" />
      </button>

      {/* Logo */}
      <Link to="/" className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
        <img src="/LOGO.png" className="w-20" alt="Brand Logo" />
      </Link>

      {/* Right Icons */}
      <div className="flex items-center space-x-4 text-gray-600">
        <button aria-label="User Profile"><User className="w-5 h-5 hover:text-black transition-colors" /></button>
        <div className="relative">
          <button aria-label="Cart"><ShoppingBag className="w-5 h-5 hover:text-black transition-colors" /></button>
          <span className="absolute -top-1 -right-1 bg-black text-white text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center">0</span>
        </div>
        <button aria-label="Search"><Search className="w-5 h-5 hover:text-black transition-colors" /></button>
      </div>
    </div>
  </header>
);

const ProductCard = ({ product }: { product: Product }) => {
  const navigate = useNavigate();
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group cursor-pointer"
      onClick={() => navigate(`/order/${product.id}`)}
    >
      <div className="aspect-[4/5] overflow-hidden bg-gray-100 relative">
        <img 
          src={product.images[0]} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
          <ShoppingBag className="w-4 h-4" />
        </div>
      </div>
      <div className="mt-4 text-center">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-800 line-clamp-1">{product.name}</h3>
        <p className="text-[11px] text-gray-500 mt-1">
          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
        </p>
      </div>
    </motion.div>
  );
};

const ImageSlider = ({ images }: { images: string[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="flex gap-4 h-full">
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="hidden sm:flex flex-col space-y-2 w-16 shrink-0">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={cn(
                "aspect-[4/5] w-full overflow-hidden border transition-all",
                idx === currentIndex ? "border-black opacity-100" : "border-transparent opacity-50 hover:opacity-100"
              )}
            >
              <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </button>
          ))}
        </div>
      )}

      {/* Main Image */}
      <div className="relative flex-grow aspect-[4/5] bg-gray-100 overflow-hidden group">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentIndex}
            src={images[currentIndex]}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/50 backdrop-blur p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white shadow-sm"
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={next}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/50 backdrop-blur p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white shadow-sm"
              aria-label="Next Image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
              {images.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentIndex ? "bg-black w-4" : "bg-black/20 w-1.5"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const CatalogPage = () => {
  // Scroll to top saat load halaman
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </main>
  );
};

const OrderForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = PRODUCTS.find(p => p.id === id);
  
  // Scroll to top saat masuk halaman order
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    street: "",
    rt_rw: "",
    kelurahan: "",
    kecamatan: "",
    city: "",
    province: "",
    zip: "",
    size: "M"
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!product) return <div className="p-20 text-center font-medium">Product not found.</div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // SAVE TO FIREBASE
      await addDoc(collection(db, "orders"), {
        productId: product.id,
        productName: product.name,
        price: product.price,

        customerName: formData.name,
        email: formData.email,
        phone: formData.phone,

        address: {
          street: formData.street,
          rt_rw: formData.rt_rw,
          kelurahan: formData.kelurahan,
          kecamatan: formData.kecamatan,
          city: formData.city,
          province: formData.province,
          zip: formData.zip,
        },

        size: formData.size,

        createdAt: serverTimestamp(),
        status: "pending"
      });

      // WHATSAPP MESSAGE
      const messageText = `
        ORDER BARU - PAPABEAST

        Produk: ${product.name}
        Size: ${formData.size}
        Harga: ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}

        ━━━━━━━━━━━━━━━━
        DATA PEMBELI
        ━━━━━━━━━━━━━━━━
        Nama: ${formData.name}
        Email: ${formData.email}
        No HP: ${formData.phone}

        ━━━━━━━━━━━━━━━━
        ALAMAT PENGIRIMAN
        ━━━━━━━━━━━━━━━━
        Jalan: ${formData.street}
        RT/RW: ${formData.rt_rw}
        Kelurahan: ${formData.kelurahan}
        Kecamatan: ${formData.kecamatan}
        Kota: ${formData.city}
        Provinsi: ${formData.province}
        Kode Pos: ${formData.zip}
      `.trim();

      const encodedMessage = encodeURIComponent(messageText);
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

      window.open(waUrl, "_blank");

      alert("Pesanan berhasil dibuat! Anda akan diarahkan ke WhatsApp.");
      navigate("/");

    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memproses pesanan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-black mb-8 transition-colors group"
      >
        <ArrowLeft className="w-3 h-3 mr-2 transition-transform group-hover:-translate-x-1" /> Back to Catalog
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <ImageSlider images={product.images} />
        <div>
          <h1 className="text-xl font-black italic logo-font uppercase tracking-tighter mb-2">{product.name}</h1>
          <p className="text-lg font-medium text-gray-600 mb-4">
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
          </p>
          <div className="text-[11px] text-gray-500 leading-relaxed">
  {product.description}
</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-black pb-2 mb-6">Shipping Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Full Name</label>
            <input required name="name" value={formData.name} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Email Address</label>
            <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Phone Number (WhatsApp)</label>
            <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" placeholder="0812..." />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Size</label>
            <select name="size" value={formData.size} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm bg-transparent cursor-pointer">

              <option value="M">Medium (M)</option>
              <option value="L">Large (L)</option>
              <option value="XL">Extra Large (XL)</option>
              
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase text-gray-400">Street Address</label>
          <input required name="street" value={formData.street} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" placeholder="Nama Jalan, No. Rumah" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">RT/RW</label>
            <input required name="rt_rw" value={formData.rt_rw} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Kelurahan/Desa</label>
            <input required name="kelurahan" value={formData.kelurahan} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Kecamatan</label>
            <input required name="kecamatan" value={formData.kecamatan} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Kode Pos</label>
            <input required name="zip" value={formData.zip} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Kota/Kabupaten</label>
            <input required name="city" value={formData.city} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400">Provinsi</label>
            <input required name="province" value={formData.province} onChange={handleChange} className="w-full border-b border-gray-200 py-2 focus:border-black outline-none transition-colors text-sm" />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-black text-white py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-gray-900 transition-colors disabled:bg-gray-400 mt-8"
        >
          {isSubmitting ? "Processing..." : "Complete Order via WhatsApp"}
        </button>
      </form>
    </div>
  );
};

const Footer = () => {
  return (
    <footer className="border-t border-gray-100 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
        <div className="flex flex-col items-center md:items-start">
          <img src="/PPBST.png" className="w-48" alt="Papa Beast Logo" />
        </div>
        
        <div className="flex space-x-8 text-gray-500">
          <a href="https://www.instagram.com/papabeast.official/" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors" aria-label="Instagram">
            <FaInstagram className="w-5 h-5" />
          </a>
          <a href="https://wa.wizard.id/c4358c  m" className="hover:text-black transition-colors" aria-label="Whatsapp">
            <FaWhatsapp className="w-5 h-5" />
          </a>
          <a href="#" className="hover:text-black transition-colors" aria-label="Terms">
            <FaFileContract className="w-5 h-5" />
          </a>
          <a href="#" className="hover:text-black transition-colors" aria-label="Privacy">
            <FaShieldAlt className="w-5 h-5" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-grow">
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/order/:id" element={<OrderForm />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
}