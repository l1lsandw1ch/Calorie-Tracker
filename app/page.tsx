import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Camera, ChartBar, History, Leaf, Check, Zap, Shield } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-green-50 dark:from-gray-950 dark:to-green-950/20">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">NutriSnap</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Zap className="w-3.5 h-3.5" />
            AI-Powered Nutrition Analysis
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6">
            Know what&apos;s in
            <span className="gradient-text block">every bite</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Snap a photo of your meal and get instant, accurate nutrition
            information powered by AI. Track calories, protein, carbs, and fat
            effortlessly.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="xl" variant="gradient" asChild>
              <Link href="/dashboard">
                <Camera className="w-5 h-5" />
                Start Tracking Free
              </Link>
            </Button>
            <Button size="xl" variant="outline" asChild>
              <Link href="/scan">Try a Demo</Link>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-4">
            No credit card required · Works with any food
          </p>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-20 px-4 bg-white dark:bg-gray-950/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">
              Everything you need to track nutrition
            </h2>
            <p className="text-muted-foreground">
              Powerful features designed for real-world use
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Camera,
                title: "AI Food Detection",
                description:
                  "Our AI identifies multiple food items in a single photo, estimating weight and calories for each item separately.",
                color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
              },
              {
                icon: ChartBar,
                title: "Full Macro Tracking",
                description:
                  "Track protein, carbs, and fats alongside calories. Set custom goals and see your progress in real-time.",
                color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
              },
              {
                icon: History,
                title: "Meal History",
                description:
                  "Every meal is logged with its photo and full nutrition data. View weekly trends and spot patterns.",
                color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border bg-card hover:shadow-md transition-shadow"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${feature.color}`}
                >
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">How it works</h2>
            <p className="text-muted-foreground">
              From photo to nutrition data in seconds
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Take a photo",
                description:
                  "Snap a picture of your meal or upload an existing photo from your gallery.",
              },
              {
                step: "02",
                title: "AI analyzes it",
                description:
                  "Our AI identifies each food item, estimates portions in grams, and calculates nutrition.",
              },
              {
                step: "03",
                title: "Edit & save",
                description:
                  "Review the results, make corrections if needed, then save to your daily log.",
              },
            ].map((step) => (
              <div key={step.step} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4 shadow-lg">
                  {step.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="py-16 px-4 bg-white dark:bg-gray-950/50">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            {[
              { stat: "50+", label: "Food categories detected" },
              { stat: "<5s", label: "Average analysis time" },
              { stat: "95%", label: "Detection accuracy" },
            ].map((item) => (
              <div key={item.label} className="p-6">
                <p className="text-4xl font-bold gradient-text mb-2">
                  {item.stat}
                </p>
                <p className="text-muted-foreground text-sm">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key features list */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">
            Built for real nutrition tracking
          </h2>
          <div className="space-y-3">
            {[
              "Detects multiple foods in one photo",
              "Estimates portion sizes in grams",
              "Full macronutrient breakdown",
              "Manual editing for corrections",
              "Daily progress dashboard",
              "Weekly trend charts",
              "Meal history with photos",
              "Custom calorie & macro goals",
              "Mobile-first design",
            ].map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
              >
                <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
                </div>
                <span className="text-sm text-foreground">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-10 text-white shadow-xl">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold mb-3">
              Start your nutrition journey
            </h2>
            <p className="text-green-100 mb-8 leading-relaxed">
              NutriSnap is free to use. No subscriptions, no credit card
              required. Just snap and track.
            </p>
            <Button size="xl" variant="outline" className="bg-white text-green-700 hover:bg-green-50 border-0" asChild>
              <Link href="/dashboard">
                <Camera className="w-5 h-5" />
                Get Started Now
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-md flex items-center justify-center">
              <Leaf className="w-3 h-3 text-white" />
            </div>
            <span className="font-semibold text-sm gradient-text">NutriSnap</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            AI estimates may not be 100% accurate. Always consult a healthcare
            professional for medical nutrition advice.
          </p>
          <p className="text-xs text-muted-foreground">
            © 2026 NutriSnap
          </p>
        </div>
      </footer>
    </div>
  );
}
