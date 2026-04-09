import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { PenTool, Palette, Sparkles, BookOpen } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-serif">
      <nav className="p-6 flex items-center justify-between max-w-5xl mx-auto font-sans">
        <div className="flex items-center gap-2 text-xl font-medium tracking-tight">
          <BookOpen className="w-6 h-6 text-primary" />
          <span>Studio Log</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in" className="text-sm font-medium hover:text-primary transition-colors">
            Sign In
          </Link>
          <Link href="/sign-up">
            <Button className="rounded-full px-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
              Start Logging
            </Button>
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="space-y-8"
          >
            <h1 className="text-5xl md:text-6xl font-medium leading-[1.1] text-foreground tracking-tight">
              A quiet place to <br className="hidden md:block" />
              <span className="text-primary italic">record your practice.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-md font-sans">
              Studio Log is a digital sketchbook for artists, makers, and creators. Track what you work on, how it felt, and what materials you used—without the noise of social media.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 font-sans">
              <Link href="/sign-up">
                <Button size="lg" className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground text-base shadow-sm w-full sm:w-auto h-12">
                  Open your journal
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-200/20 to-amber-100/40 rounded-3xl transform rotate-3 scale-105 -z-10 dark:from-orange-900/20 dark:to-amber-900/20" />
            <div className="bg-card border border-border shadow-xl rounded-3xl p-8 space-y-6 relative overflow-hidden font-sans">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <PenTool className="w-24 h-24 text-primary transform rotate-12" />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                    <Palette className="w-3 h-3" />
                  </span>
                  Personal Project
                  <span className="mx-2 text-border">•</span>
                  Today
                </div>
                <h3 className="text-2xl font-serif font-medium text-foreground">Watercolor studies</h3>
                <p className="text-muted-foreground">Spent time exploring new mixing techniques with the Daniel Smith palette. Finally getting the hang of wet-on-wet washes.</p>
              </div>

              <div className="flex items-center gap-4 pt-4">
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                    watercolor
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                    paper
                  </span>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-2xl" title="in the flow">🌊</span>
                  <span className="text-sm font-medium text-orange-600 dark:text-orange-400">90 min</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-32 border-t border-border pt-16 font-sans">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-primary mb-6">
              <PenTool className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-medium text-foreground">Log your sessions</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">Record your daily creative work with quick, focused entries. Note your duration, tools, and headspace.</p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center text-pink-600 dark:text-pink-400 mb-6">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-medium text-foreground">Track how it feels</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">The creative process is emotional. Keep a pulse on your motivation, frustration, and moments of flow.</p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6">
              <Palette className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-medium text-foreground">Discover insights</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">See patterns in your practice over time. Learn when you're most productive and what materials you favor.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
