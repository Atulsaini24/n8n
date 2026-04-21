"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Bot, Zap, Globe, Cpu, CheckCircle2, Coins } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';
import { motion, Variants } from 'framer-motion';

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.2, delayChildren: 0.3 }
    }
};

const itemVariants: Variants = {
    hidden: { y: 30, opacity: 0, filter: 'blur(10px)' },
    visible: { 
        y: 0, 
        opacity: 1, 
        filter: 'blur(0px)',
        transition: { type: "spring", bounce: 0.4, duration: 0.8 } 
    }
};

// --- FIX 1: Added 'as const' to ease ---
const floatingAnimation = {
    y: [-10, 10],
    transition: {
        duration: 4,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "easeInOut" as const
    }
};

// --- FIX 2: Added 'as const' to ease ---
const backgroundBlobAnimation = {
    scale: [1, 1.2, 1],
    opacity: [0.1, 0.2, 0.1],
    transition: { 
        duration: 8, 
        repeat: Infinity, 
        ease: "easeInOut" as const 
    }
};

export default function LandingPage() {
  const { userId, isLoaded } = useAuth();

  return (
    <div className="min-h-screen bg-neutral-950 text-white selection:bg-emerald-500/30 overflow-hidden">
      
      {/* BACKGROUND GRADIENTS */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <motion.div 
            animate={{ ...backgroundBlobAnimation, x: [-20, 20, -20], y: [-20, 20, -20] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px]" 
        />
        <motion.div 
            animate={{ ...backgroundBlobAnimation, scale: [1.2, 1, 1.2], x: [20, -20, 20] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[120px]" 
        />
      </div>

      {/* NAVBAR */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-50 border-b border-white/5 bg-white/5 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
                <div className="w-8 h-8 bg-gradient-to-tr from-emerald-500 to-cyan-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                    <Zap className="w-5 h-5 fill-white" />
                </div>
                <span>Automata</span>
            </div>
            
            <div className="flex items-center gap-4">
                {!isLoaded ? (
                    <div className="w-20 h-8 bg-neutral-800 animate-pulse rounded"/>
                ) : userId ? (
                     <Link href="/dashboard">
                        <Button className="bg-white text-black hover:bg-neutral-200 font-medium">
                            Go to Dashboard <ArrowRight className="w-4 h-4 ml-1"/>
                        </Button>
                     </Link>
                ) : (
                    <>
                        <Link href="/sign-in" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors">Login</Link>
                        <Link href="/sign-up">
                            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20">
                                Get Started
                            </Button>
                        </Link>
                    </>
                )}
            </div>
        </div>
      </motion.nav>

      {/* HERO SECTION */}
      <section className="relative z-10 pt-32 pb-20 px-6 text-center max-w-5xl mx-auto">
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                v1.0 is now live
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-gradient-to-b from-white to-neutral-400 bg-clip-text text-transparent">
                Automate your life <br/> with <span className="text-emerald-500">Intelligent AI.</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto mb-10">
                Build complex workflows in minutes. Scrape the web, generate AI content, and sync with your favorite tools. No coding required.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href={userId ? "/dashboard" : "/sign-up"}>
                    <Button size="lg" className="h-12 px-8 bg-white text-black hover:bg-neutral-200 rounded-full font-medium text-base transition-all hover:scale-105 hover:shadow-xl hover:shadow-white/10">
                        Start Building Free
                    </Button>
                </Link>
                <Link href="#features">
                    <Button variant="outline" size="lg" className="h-12 px-8 border-neutral-800 bg-neutral-900/50 hover:bg-neutral-800 text-white rounded-full font-medium text-base">
                        How it Works
                    </Button>
                </Link>
            </motion.div>
        </motion.div>

        {/* HERO IMAGE MOCKUP */}
        <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.8, duration: 1, type: "spring" }}
            className="mt-20 relative"
        >
            <motion.div animate={floatingAnimation} className="relative z-30">
                <div className="rounded-xl border border-white/10 bg-neutral-900/50 p-2 shadow-2xl shadow-emerald-500/10 backdrop-blur-sm">
                     <div className="rounded-lg bg-neutral-950/80 border border-white/5 aspect-video flex items-center justify-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-grid-white/[0.05] pointer-events-none" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[60%] border border-dashed border-neutral-800 rounded-lg flex items-center justify-center">
                            <div className="flex gap-8">
                                <motion.div whileHover={{y:-5}} className="w-16 h-16 bg-neutral-800/80 border border-white/5 rounded-xl flex items-center justify-center shadow-lg cursor-pointer">
                                    <Globe className="text-orange-500 w-8 h-8" />
                                </motion.div>
                                <div className="flex items-center text-neutral-600"><ArrowRight className="w-6 h-6 animate-pulse"/></div>
                                <motion.div whileHover={{y:-5}} className="w-16 h-16 bg-neutral-800/80 border border-white/5 rounded-xl flex items-center justify-center shadow-lg cursor-pointer">
                                    <Bot className="text-indigo-500 w-8 h-8" />
                                </motion.div>
                                <div className="flex items-center text-neutral-600"><ArrowRight className="w-6 h-6 animate-pulse"/></div>
                                <motion.div whileHover={{y:-5}} className="w-16 h-16 bg-neutral-800/80 border border-white/5 rounded-xl flex items-center justify-center shadow-lg cursor-pointer">
                                    <Coins className="text-emerald-500 w-8 h-8" />
                                </motion.div>
                            </div>
                        </div>
                     </div>
                </div>
            </motion.div>
            <div className="absolute -inset-x-10 bottom-[-20%] h-[50%] bg-gradient-to-t from-neutral-950 via-neutral-950/80 to-transparent z-20 pointer-events-none" />
        </motion.div>
      </section>

      {/* COMPANIES */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="py-10 border-y border-white/5 bg-white/5 backdrop-blur-sm"
      >
        <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-sm text-neutral-500 mb-6 font-medium tracking-wide">TRUSTED BY INNOVATORS AT</p>
            <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500 cursor-default">
                <span className="text-xl font-bold font-serif hover:text-emerald-400 transition-colors">ACME Corp</span>
                <span className="text-xl font-bold font-mono hover:text-emerald-400 transition-colors">Globex</span>
                <span className="text-xl font-bold font-sans tracking-tighter hover:text-emerald-400 transition-colors">Soylent</span>
                <span className="text-xl font-bold italic hover:text-emerald-400 transition-colors">Initech</span>
                <span className="text-xl font-bold hover:text-emerald-400 transition-colors">Umbrella</span>
            </div>
        </div>
      </motion.section>

      {/* FEATURES */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6">
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
        >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Everything you need to <span className="text-emerald-500">scale.</span></h2>
            <p className="text-neutral-400 max-w-xl mx-auto">Our platform provides the building blocks for modern automation. Drag, drop, and deploy in seconds.</p>
        </motion.div>

        <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
            <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.01 }} className="col-span-1 md:col-span-2 bg-neutral-900/50 border border-white/10 rounded-3xl p-8 hover:border-emerald-500/50 transition-all group overflow-hidden relative shadow-lg hover:shadow-emerald-900/20">
                <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 group-hover:scale-110 transition-all duration-500">
                    <Bot className="w-48 h-48 text-emerald-500 -mr-10 -mt-10" />
                </div>
                <div className="relative z-10">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4 text-emerald-500 shadow-lg shadow-emerald-500/20">
                        <Cpu className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Powered by GPT-4</h3>
                    <p className="text-neutral-400 max-w-sm">Built-in AI nodes allow you to summarize text, generate emails, or analyze sentiment with a single click.</p>
                </div>
            </motion.div>

            <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} className="bg-neutral-900/50 border border-white/10 rounded-3xl p-8 hover:border-orange-500/50 transition-all group shadow-lg hover:shadow-orange-900/20">
                <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center mb-4 text-orange-500 shadow-lg shadow-orange-500/20">
                    <Globe className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Web Scraper</h3>
                <p className="text-neutral-400">Extract data from any website automatically. Turn the web into your database.</p>
            </motion.div>

            <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} className="bg-neutral-900/50 border border-white/10 rounded-3xl p-8 hover:border-blue-500/50 transition-all group shadow-lg hover:shadow-blue-900/20">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mb-4 text-blue-500 shadow-lg shadow-blue-500/20">
                    <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Cron Scheduling</h3>
                <p className="text-neutral-400">Run workflows every hour, day, or week. Set it and forget it.</p>
            </motion.div>

             <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.01 }} className="col-span-1 md:col-span-2 bg-neutral-900/50 border border-white/10 rounded-3xl p-8 hover:border-pink-500/50 transition-all group shadow-lg hover:shadow-pink-900/20 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 group-hover:rotate-12 transition-all duration-500">
                    <Zap className="w-48 h-48 text-pink-500 -mr-10 -mt-10" />
                </div>
                <div className="relative z-10">
                    <div className="w-12 h-12 bg-pink-500/20 rounded-full flex items-center justify-center mb-4 text-pink-500 shadow-lg shadow-pink-500/20">
                        <Zap className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Instant Webhooks</h3>
                    <p className="text-neutral-400">Connect to Stripe, Typeform, or your own custom API. Trigger workflows instantly when events happen.</p>
                </div>
            </motion.div>
        </motion.div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 text-center px-6">
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, type: "spring" }}
            className="max-w-4xl mx-auto bg-gradient-to-br from-emerald-900/50 to-neutral-900 border border-emerald-500/20 rounded-3xl p-12 relative overflow-hidden shadow-2xl shadow-emerald-900/30"
        >
            <div className="absolute top-0 left-0 w-full h-full bg-grid-white/[0.02] pointer-events-none" />
            <h2 className="text-4xl font-bold mb-6 relative z-10">Ready to automate your future?</h2>
            <p className="text-lg text-neutral-400 mb-8 relative z-10">Join thousands of developers building smart agents today.</p>
            <Link href={userId ? "/dashboard" : "/sign-up"}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button size="lg" className="h-14 px-10 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full font-bold text-lg shadow-xl shadow-emerald-500/20 relative z-10">
                        Get Started for Free
                    </Button>
                </motion.div>
            </Link>
        </motion.div>
      </section>

      <footer className="py-10 border-t border-white/10 text-center text-neutral-500 text-sm bg-neutral-950 relative z-10">
        <div className="flex justify-center gap-6 mb-4">
            <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">Twitter</a>
            <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">GitHub</a>
            <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">Discord</a>
        </div>
        <p>&copy; 2026 Automata Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}