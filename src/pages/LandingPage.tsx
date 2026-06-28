import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Sparkles,
  Zap,
  Shield,
  Cpu,
  Terminal,
  Layers,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  MessageSquare,
  Play,
  Star,
  Menu,
  X
} from "lucide-react";

export default function LandingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const features = [
    {
      icon: <Terminal className="w-6 h-6 text-indigo-400" />,
      title: "AI Development Assistant",
      description: "Write clean code, debug syntax, refactor legacy scripts, or generate robust automated tests in seconds."
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-pink-400" />,
      title: "Workspace Chat & Document Analysis",
      description: "Upload PDFs, text, or documentation and engage in deep reasoning with long-context Google Gemini AI."
    },
    {
      icon: <Layers className="w-6 h-6 text-emerald-400" />,
      title: "Automated Workflow Pipelines",
      description: "Chaining prompt sequences, filtering outputs, and creating autonomous background agents that execute on triggers."
    },
    {
      icon: <Cpu className="w-6 h-6 text-amber-400" />,
      title: "Optimized Prompt Library",
      description: "Dozens of hand-crafted prompts engineered specifically for marketing, research, operations, and development."
    },
    {
      icon: <Zap className="w-6 h-6 text-cyan-400" />,
      title: "Real-time Work Analytics",
      description: "Gain complete visibility of your word usage, team velocity, and automated AI request statistics on visual charts."
    },
    {
      icon: <Shield className="w-6 h-6 text-violet-400" />,
      title: "Enterprise Grade Security",
      description: "Your business secrets remain yours. We enforce strict data policies and never use your prompts for model training."
    }
  ];

  const pricingPlans = [
    {
      name: "Starter",
      description: "Perfect for students & curious individuals",
      priceMonthly: 0,
      priceAnnual: 0,
      features: [
        "10,000 words generated / mo",
        "Standard Gemini API access",
        "3 dynamic workspace templates",
        "Local browser history tracking",
        "Community forum support"
      ],
      cta: "Get Started Free",
      popular: false
    },
    {
      name: "Pro Professional",
      description: "Designed for professionals, freelancers & creators",
      priceMonthly: 29,
      priceAnnual: 19,
      features: [
        "Unlimited words generated",
        "High-priority Gemini Pro & Flash access",
        "Unlimited workspace templates",
        "Durable Cloud Firestore workspace storage",
        "Full usage analytics & visual dashboards",
        "Email support (under 12 hours response)"
      ],
      cta: "Start Pro Trial",
      popular: true
    },
    {
      name: "Enterprise",
      description: "Tailored for high-growth businesses & teams",
      priceMonthly: 129,
      priceAnnual: 99,
      features: [
        "Dedicated workspace sandboxes",
        "Custom enterprise API key usage",
        "Multi-agent collaborative dashboards",
        "Custom training prompt pipelines",
        "Dedicated accounts manager & 24/7 Slack",
        "Custom SLA guarantees"
      ],
      cta: "Contact Sales",
      popular: false
    }
  ];

  const testimonials = [
    {
      quote: "FlowMind AI completely replaced three of our disconnected AI tools. Having prompts, documentation, and agent analytics in one beautiful workspace is a massive timesaver.",
      author: "Sarah Jenkins",
      role: "Lead Product Manager, AlphaTech",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"
    },
    {
      quote: "As a developer, I was skeptical about prompt wrappers. But FlowMind's pipeline automation and template organization fits perfectly into my engineering workflows.",
      author: "Marcus Chen",
      role: "Senior Full-Stack Developer",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120"
    },
    {
      quote: "Our marketing output increased tenfold while retaining premium quality. The customized templates for blog generation work effortlessly with Gemini Flash.",
      author: "Elena Rostova",
      role: "VP of Growth, Bloom Media",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120"
    }
  ];

  const faqs = [
    {
      q: "What is FlowMind AI and how does it help me?",
      a: "FlowMind AI is a unified productivity platform powered by Google Gemini AI. It helps you design workspace agents, execute complex prompts, organize documents, and build automation pipelines in a single, beautiful dashboard."
    },
    {
      q: "How does the pricing work and is there a free tier?",
      a: "Yes! Our Starter plan is 100% free and includes 10,000 words generated per month. Our Pro plan unlocks unlimited generations, full cloud persistence, and high-performance workspaces, with a 30% discount if billed annually."
    },
    {
      q: "Is my workspace data used to train the AI models?",
      a: "No. We enforce extremely strict data security. Your files, workspace prompts, history, and outputs are private, stored securely in Firebase, and never shared or used to train Gemini models."
    },
    {
      q: "Can I connect my own Google Cloud Gemini API key?",
      a: "Yes! Our Enterprise and custom tiers support custom API keys, allowing you to bypass default rate-limits and access specialized custom model endpoints directly."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Dynamic Background Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-pink-600/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-emerald-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Header / Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-panel-dark border-b border-slate-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              FlowMind<span className="text-indigo-400">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-slate-400 hover:text-white transition">Features</a>
            <a href="#pricing" className="text-sm font-medium text-slate-400 hover:text-white transition">Pricing</a>
            <a href="#testimonials" className="text-sm font-medium text-slate-400 hover:text-white transition">Testimonials</a>
            <a href="#faq" className="text-sm font-medium text-slate-400 hover:text-white transition">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link to="/dashboard" className="text-sm font-medium text-slate-300 hover:text-white transition">
              Sign In
            </Link>
            <Link
              to="/dashboard"
              className="px-4.5 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-sm font-semibold text-white transition shadow-lg shadow-indigo-500/15 hover:shadow-indigo-500/25 flex items-center gap-1.5"
            >
              Enter Workspace <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white transition"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden px-4 pt-2 pb-6 bg-slate-950 border-b border-slate-900 flex flex-col gap-4"
          >
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-slate-300 hover:text-white py-2"
            >
              Features
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-slate-300 hover:text-white py-2"
            >
              Pricing
            </a>
            <a
              href="#testimonials"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-slate-300 hover:text-white py-2"
            >
              Testimonials
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-slate-300 hover:text-white py-2"
            >
              FAQ
            </a>
            <hr className="border-slate-900" />
            <div className="flex flex-col gap-3">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-slate-300 hover:text-white transition font-medium"
              >
                Sign In
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold"
              >
                Enter Workspace
              </Link>
            </div>
          </motion.div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-24 md:pt-40 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center relative">
        {/* Decorative Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 mb-8 shadow-inner"
        >
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest font-display">
            V2.0 Platform Live
          </span>
        </motion.div>

        {/* Headings */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-tight max-w-4xl"
        >
          Automate Daily Work with{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Gemini Powered Agents
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl leading-relaxed font-sans"
        >
          FlowMind AI is a premium SaaS productivity platform. Design custom content,
          refactor complex code scripts, and run multi-agent automation workflows instantly.
        </motion.p>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 z-10"
        >
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold text-base transition duration-300 shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:scale-[1.02] flex items-center justify-center gap-2"
          >
            Enter Workspace <ArrowRight className="w-5 h-5" />
          </Link>
          <a
            href="#features"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-semibold text-base transition duration-300 hover:bg-slate-800/80 hover:text-white flex items-center justify-center gap-2"
          >
            Explore Features <Play className="w-4 h-4 fill-current text-slate-400" />
          </a>
        </motion.div>

        {/* Dashboard Visual Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="mt-16 w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-900/40 p-2 shadow-2xl shadow-indigo-500/5 relative group"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-2xl pointer-events-none"></div>
          <div className="rounded-xl border border-slate-800/60 overflow-hidden bg-slate-950 p-4">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/60"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/60"></div>
                <span className="text-xs text-slate-500 font-mono ml-4">workspace_controller_dashboard.ts</span>
              </div>
              <div className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                <span className="text-[10px] font-mono text-indigo-300 uppercase">Interactive Preview</span>
              </div>
            </div>

            {/* Simulated UI layout inside hero */}
            <div className="grid grid-cols-12 gap-4 text-left">
              <div className="col-span-3 border-r border-slate-900 pr-4 hidden sm:block">
                <div className="space-y-2">
                  <div className="h-6 w-full bg-indigo-500/10 rounded-md border border-indigo-500/20"></div>
                  <div className="h-6 w-5/6 bg-slate-900 rounded-md"></div>
                  <div className="h-6 w-4/5 bg-slate-900 rounded-md"></div>
                  <div className="h-6 w-full bg-slate-900 rounded-md"></div>
                </div>
              </div>
              <div className="col-span-12 sm:col-span-9 space-y-4">
                <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800/80 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center">
                      <Terminal className="w-4 h-4 text-pink-400" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">Refactoring Service Component</h4>
                      <p className="text-[10px] text-slate-500 font-mono">Input: refactor database queries for scale</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono">
                    Completed
                  </span>
                </div>
                <div className="p-4 bg-indigo-950/20 rounded-xl border border-indigo-500/10 space-y-2">
                  <div className="h-2 w-1/3 bg-indigo-400/40 rounded"></div>
                  <div className="h-2 w-full bg-slate-800/80 rounded"></div>
                  <div className="h-2 w-full bg-slate-800/80 rounded"></div>
                  <div className="h-2 w-4/5 bg-slate-800/80 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Feature Section */}
      <section id="features" className="py-24 bg-slate-950 border-t border-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-tight">
              Powerful Tools Crafted for Your{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Everyday Automation
              </span>
            </h2>
            <p className="mt-4 text-slate-400 text-lg">
              Unlock modular features powered by modern long-context language processing models. Done with speed and supreme UI aesthetics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass-panel-dark rounded-2xl p-6 glass-card-hover border border-slate-900"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-5">
                  {feat.icon}
                </div>
                <h3 className="font-display font-bold text-lg text-slate-100">{feat.title}</h3>
                <p className="mt-3 text-slate-400 text-sm leading-relaxed">{feat.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-slate-950 border-t border-slate-900 relative">
        <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-tight">
              Simple, Transparent{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Pricing Tiers
              </span>
            </h2>
            <p className="mt-4 text-slate-400 text-lg">
              Choose the right plan to expand your productivity or scale your business operations with Gemini workspace access.
            </p>

            {/* Billing toggle */}
            <div className="mt-8 inline-flex items-center gap-3 p-1 rounded-full bg-slate-900 border border-slate-800">
              <button
                onClick={() => setIsAnnual(false)}
                className={`px-4.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  !isAnnual ? "bg-indigo-500 text-white shadow" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Monthly Billing
              </button>
              <button
                onClick={() => setIsAnnual(true)}
                className={`px-4.5 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1 ${
                  isAnnual ? "bg-indigo-500 text-white shadow" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Annual Billing{" "}
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full font-bold">
                  Save 30%
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {pricingPlans.map((plan, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`glass-panel-dark rounded-2xl p-8 border flex flex-col justify-between relative ${
                  plan.popular ? "border-indigo-500/50 shadow-lg shadow-indigo-500/5" : "border-slate-900"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-[10px] font-bold tracking-wider uppercase text-white shadow">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="font-display font-extrabold text-2xl text-slate-100">{plan.name}</h3>
                  <p className="mt-2 text-slate-400 text-xs">{plan.description}</p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="font-display font-extrabold text-4xl text-slate-100">
                      ${isAnnual ? plan.priceAnnual : plan.priceMonthly}
                    </span>
                    <span className="text-slate-500 text-sm font-medium">/ month</span>
                  </div>

                  <hr className="my-6 border-slate-900" />

                  <ul className="space-y-4">
                    {plan.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <CheckCircle2 className="w-4.5 h-4.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link
                    to="/dashboard"
                    className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition ${
                      plan.popular
                        ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow hover:scale-[1.01]"
                        : "bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-slate-950 border-t border-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-tight">
              Trusted by Outstanding{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Teams and Professionals
              </span>
            </h2>
            <p className="mt-4 text-slate-400 text-lg">
              Read how FlowMind AI automates work pipelines and helps individuals achieve 10x velocity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, idx) => (
              <div key={idx} className="glass-panel-dark rounded-2xl p-6 border border-slate-900 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-300 text-sm italic leading-relaxed">"{test.quote}"</p>
                </div>
                <div className="flex items-center gap-3.5 mt-6 pt-6 border-t border-slate-900/60">
                  <img src={test.avatar} alt={test.author} className="w-10 h-10 rounded-full object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">{test.author}</h4>
                    <p className="text-[10px] text-slate-500">{test.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-24 bg-slate-950 border-t border-slate-900 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-tight">
              Frequently Asked{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
            <p className="mt-4 text-slate-400 text-sm">
              Quick answers about accounts, API usage, integration scope, and data persistence guarantees.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="glass-panel-dark rounded-2xl border border-slate-900 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between font-semibold font-display text-slate-200 hover:text-white transition"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${
                      activeFaq === idx ? "rotate-180 text-indigo-400" : ""
                    }`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 text-slate-400 text-sm leading-relaxed border-t border-slate-900/30 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-16 text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-display font-bold text-slate-200 text-lg">FlowMind AI</span>
          </div>

          <p className="text-xs">&copy; 2026 FlowMind AI Corp. All rights reserved. Built with Google Gemini AI.</p>

          <div className="flex gap-6 text-xs text-slate-400">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <a href="#" className="hover:text-white transition">Security Info</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
