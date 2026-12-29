// src/components/About.jsx
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import heroImage from "../assets/image/image.png";

import {
  ArrowRight, ShieldCheck, Truck, Sparkles, Star, ShoppingBag, Users,
  Globe, Zap, BadgeCheck, Headphones, CreditCard, Package, Boxes, Receipt,
  BarChart3, AlertTriangle, Lock,
} from "lucide-react";

const HERO_BG = "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=2070&auto=format&fit=crop";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

export default function About() {
  const navigate = useNavigate();
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.95]);

  return (
    <main className="min-h-screen bg-white overflow-x-hidden" ref={targetRef}>
      {/* HERO — same layout */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-0">
        <div className="absolute inset-0 z-0">
          <img src={HERO_BG} alt="SuqHub Inventory & Sales" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/70" />
        </div>

        <div className="absolute top-20 right-10 animate-float-slow z-10 opacity-10">
          <ShoppingBag size={100} className="text-white" />
        </div>
        <div className="absolute bottom-20 left-10 animate-float-fast z-10 opacity-10">
          <Boxes size={80} className="text-white" />
        </div>
        <div className="absolute top-1/3 left-1/4 animate-pulse-slow z-10 opacity-5">
          <Star size={120} className="text-white" />
        </div>

        <div className="relative z-20 w-full max-w-7xl mx-auto px-5">
          <motion.div
            style={{ opacity: heroOpacity, scale: heroScale }}
            className="grid items-center gap-8 lg:gap-12 lg:grid-cols-2"
          >
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="flex flex-col justify-center space-y-5 text-center lg:text-left py-6 lg:py-0"
            >
              <motion.div
                variants={fadeUp}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm px-4 py-2 text-white w-fit mx-auto lg:mx-0"
              >
                <Sparkles size={16} />
                <span className="text-sm font-medium">Inventory & Sales for Small Businesses</span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-tight tracking-tight text-white"
              >
                Track Stock.
                <br />
                Record{" "}
                <span className="bg-gradient-to-r from-yellow-300 to-yellow-100 bg-clip-text text-transparent">
                  Sales.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-base sm:text-lg leading-relaxed text-purple-100 max-w-xl mx-auto lg:mx-0"
              >
                SuqHub is the complete inventory and sales management system for small businesses —
                manage products, track stock in real time, record sales fast, and make informed
                decisions with clear reports.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/categories")}
                  className="group flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-bold text-white shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                >
                  <ShoppingBag size={18} />
                  Explore Products
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
                </motion.button>
              </motion.div>

              <motion.div
                variants={fadeUp}
                className="flex flex-wrap gap-4 sm:gap-6 justify-center lg:justify-start pt-4"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm text-yellow-300">
                    <Boxes size={14} />
                  </div>
                  <div>
                    <div className="text-base sm:text-xl font-black text-white">Real-Time</div>
                    <div className="text-[10px] sm:text-xs text-purple-200">Stock Tracking</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm text-yellow-300">
                    <Receipt size={14} />
                  </div>
                  <div>
                    <div className="text-base sm:text-xl font-black text-white">Instant</div>
                    <div className="text-[10px] sm:text-xs text-purple-200">Sales Recording</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, x: 50 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:flex relative justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-4 rounded-full bg-purple-500/20 blur-3xl" />
                <div className="relative rounded-[40%_60%_55%_45%/45%_40%_60%_55%] overflow-hidden shadow-2xl border-4 border-white/20">
                  <img
                    src={heroImage}
                    alt="SuqHub inventory and sales system"
                    className="h-[400px] lg:h-[450px] w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-20">
          <div className="w-6 h-10 rounded-full border-2 border-white/50 flex justify-center">
            <div className="w-1 h-2 bg-white/70 rounded-full mt-2 animate-pulse" />
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid grid-cols-2 gap-4 rounded-[32px] border border-purple-100 bg-white p-5 shadow-xl md:grid-cols-3 lg:grid-cols-6">
          {[
            { value: "Real-Time", label: "Stock Tracking", icon: Boxes },
            { value: "Fast", label: "POS Sales", icon: Receipt },
            { value: "Alerts", label: "Low-Stock Notifications", icon: AlertTriangle },
            { value: "Reports", label: "Sales & Inventory", icon: BarChart3 },
            { value: "Roles", label: "Admin & Staff Access", icon: Lock },
            { value: "100%", label: "Secure System", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-3xl bg-purple-50/70 p-5 text-center transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"
              >
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white">
                  <Icon size={24} />
                </div>
                <h3 className="text-2xl font-black text-slate-950">{item.value}</h3>
                <p className="mt-1 text-xs font-bold text-slate-500">{item.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PURPOSE / MISSION / VISION */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-[32px] bg-white p-8 shadow-lg">
            <p className="text-sm font-black uppercase tracking-[0.25em] text-purple-600">
              Our Purpose
            </p>
            <h2 className="mt-4 text-4xl font-black leading-tight text-slate-950">
              Empowering small{" "}
              <span className="text-purple-600">businesses</span>, one sale at a time.
            </h2>
            <p className="mt-5 leading-7 text-slate-500">
              SuqHub helps small businesses manage products, track stock, record
              sales, and make informed decisions — all in one simple system.
            </p>
            <div className="mt-7 h-2 w-24 rounded-full bg-purple-600" />
          </div>

          <div className="rounded-[32px] bg-gradient-to-br from-purple-100 to-fuchsia-100 p-8 shadow-lg">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-purple-600 shadow-md">
              <ShoppingBag size={30} />
            </div>
            <h3 className="text-3xl font-black text-slate-950">Our Mission</h3>
            <p className="mt-4 leading-7 text-slate-600">
              To make inventory and sales management simple, secure, and affordable
              for small businesses.
            </p>
          </div>

          <div className="rounded-[32px] bg-gradient-to-br from-orange-100 to-amber-100 p-8 shadow-lg">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-md">
              <Globe size={30} />
            </div>
            <h3 className="text-3xl font-black text-slate-950">Our Vision</h3>
            <p className="mt-4 leading-7 text-slate-600">
              To become Africa's most trusted inventory and sales platform for small
              businesses.
            </p>
          </div>
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="rounded-[36px] bg-white p-8 shadow-xl">
          <div className="mb-10 text-center">
            <p className="text-sm font-black uppercase tracking-[0.25em] text-purple-600">
              Our Values
            </p>
            <h2 className="mt-3 text-4xl font-black text-slate-950">
              What drives SuqHub every day
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-500">
              We build every feature around accuracy, speed, and helping small
              businesses grow.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Accuracy",
                text: "Stock counts and sales records you can rely on.",
                icon: Boxes,
              },
              {
                title: "Trust & Security",
                text: "Role-based access protects your business data.",
                icon: ShieldCheck,
              },
              {
                title: "Simplicity",
                text: "Clean, easy-to-use screens for busy shop owners.",
                icon: BadgeCheck,
              },
              {
                title: "Innovation",
                text: "Smart features that improve how you run your business.",
                icon: Zap,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[28px] border border-slate-100 bg-slate-50 p-6 text-center transition hover:-translate-y-1 hover:bg-white hover:shadow-xl"
                >
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-600 text-white">
                    <Icon size={28} />
                  </div>
                  <h3 className="text-xl font-black text-slate-950">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-500">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[32px] bg-white p-8 shadow-xl">
            <h2 className="text-4xl font-black text-slate-950">
              Why choose{" "}
              <span className="text-purple-600">SuqHub?</span>
            </h2>

            <div className="mt-8 space-y-4">
              {[
                {
                  title: "Real-Time Stock",
                  text: "Know exactly what's in stock at any moment.",
                  icon: Boxes,
                },
                {
                  title: "Low-Stock Alerts",
                  text: "Get notified before you run out of products.",
                  icon: AlertTriangle,
                },
                {
                  title: "Fast POS Sales",
                  text: "Record sales in seconds and auto-update stock.",
                  icon: Receipt,
                },
                {
                  title: "Sales Reports",
                  text: "See top-selling products and daily revenue.",
                  icon: BarChart3,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:bg-purple-50"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600 text-white">
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-950">{item.title}</h3>
                      <p className="text-sm text-slate-500">{item.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <img
              src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?q=80&w=1200&auto=format&fit=crop"
              alt="SuqHub stock management"
              className="h-72 w-full rounded-[32px] object-cover shadow-xl sm:h-full"
            />

            <div className="grid gap-5">
              <img
                src="https://images.unsplash.com/photo-1556742044-3c52d6e88c62?q=80&w=1200&auto=format&fit=crop"
                alt="SuqHub sales recording"
                className="h-52 w-full rounded-[28px] object-cover shadow-xl"
              />

              <div className="rounded-[28px] bg-purple-600 p-7 text-white shadow-xl">
                <Package size={34} />
                <h3 className="mt-4 text-2xl font-black">Built for small business</h3>
                <p className="mt-3 text-sm leading-6 text-purple-100">
                  Designed for shop owners, cashiers, and growing businesses across Kenya.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="rounded-[36px] bg-gradient-to-r from-purple-700 via-violet-700 to-fuchsia-600 p-8 text-white shadow-2xl lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-4xl font-black leading-tight">
                Ready to organize your business?
              </h2>
              <p className="mt-3 max-w-2xl text-purple-100">
                Manage products, track stock, record sales, and view reports with SuqHub.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => navigate("/admin/login")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-black text-purple-700 hover:bg-gray-50 transition"
              >
                Open Admin Panel <ArrowRight size={18} />
              </button>
              <button
                onClick={() => navigate("/login")}
                className="inline-flex items-center justify-center rounded-2xl border border-white/30 px-7 py-4 text-sm font-black text-white hover:bg-white/10 transition"
              >
                Staff Login
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.05; transform: scale(1); }
          50% { opacity: 0.1; transform: scale(1.05); }
        }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-float-fast { animation: float-fast 4s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite; }
      `}</style>
    </main>
  );
}