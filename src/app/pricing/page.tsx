"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Sparkles, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function PricingPage() {
  const router = useRouter()
  const [loadingTier, setLoadingTier] = React.useState<string | null>(null)

  async function handleUpgrade(tier: string) {
    if (tier !== "student" && tier !== "pro") return
    setLoadingTier(tier)
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      })
      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert(data.error || "Failed to create checkout session")
      }
    } catch (error) {
      alert("Something went wrong. Please try again.")
    } finally {
      setLoadingTier(null)
    }
  }

  const plans = [
    {
      name: "Free",
      price: "$0",
      period: "/month",
      description: "Perfect for trying out GrantWriter",
      features: [
        "1 application per month",
        "2 funders (NSF GRFP, University Internal)",
        "Basic templates",
        "Watermarked DOCX export",
        "Community support",
      ],
      cta: "Current Plan",
      highlight: false,
      disabled: true,
    },
    {
      name: "Student",
      price: "$30",
      period: "/month",
      description: "For graduate students and researchers",
      features: [
        "10 applications per month",
        "All funders + custom funders",
        "Clean DOCX export (no watermark)",
        "Priority email support",
        "Iterative AI refinement",
        "Word count tracking per section",
        "Review criteria checklist",
      ],
      cta: "Upgrade to Student",
      highlight: true,
      popular: true,
      tier: "student",
    },
    {
      name: "Pro",
      price: "$50",
      period: "/month",
      description: "For labs, advisors, and power users",
      features: [
        "Unlimited applications",
        "All funders + custom funders",
        "Team seats (up to 3)",
        "Advisor review workflow",
        "Shared templates library",
        "API access (coming soon)",
        "Dedicated support",
        "Early access to new features",
      ],
      cta: "Upgrade to Pro",
      highlight: false,
      tier: "pro",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Sparkles className="h-6 w-6 text-primary" />
            GrantWriter
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              Home
            </Link>
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 lg:py-24">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              <Sparkles className="mr-1 h-3 w-3" />
              Beta Pricing - Lock in rates now
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-6">
              Simple, Transparent Pricing
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start free. Upgrade when you need more applications. No hidden fees. Cancel anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {plans.map((plan) => (
              <Card key={plan.name} className={`relative flex flex-col ${plan.highlight ? "border-primary shadow-lg" : ""}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4 flex items-baseline justify-center gap-1">
                    <span className="text-5xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground text-lg">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <ul className="space-y-3 mb-6 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm">
                        <CheckCircle className={`h-5 w-5 shrink-0 mt-0.5 ${plan.highlight ? "text-primary" : "text-green-500"}`} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.highlight ? "default" : "outline"}
                    disabled={plan.disabled || loadingTier === plan.tier}
                    onClick={() => plan.tier && handleUpgrade(plan.tier)}
                    size="lg"
                  >
                    {loadingTier === plan.tier ? (
                      <> <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing... </>
                    ) : (
                      plan.cta
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQ */}
          <section className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {[
                {
                  q: "Can I cancel anytime?",
                  a: "Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period."
                },
                {
                  q: "What happens when I hit my monthly limit?",
                  a: "You'll be notified when you're close to your limit. You can upgrade your plan or wait until the next billing cycle for your limit to reset."
                },
                {
                  q: "Is my data used to train AI models?",
                  a: "No. Your CV, applications, and funder requirements are never used to train models. They're encrypted and only accessible to you."
                },
                {
                  q: "Can I switch between plans?",
                  a: "Yes, you can upgrade or downgrade at any time. Changes take effect immediately for upgrades, and at the next billing cycle for downgrades."
                },
                {
                  q: "What payment methods do you accept?",
                  a: "We accept all major credit cards, Apple Pay, and Google Pay through Stripe. We never see your full card details."
                },
                {
                  q: "Do you offer refunds?",
                  a: "We offer a 7-day money-back guarantee on your first payment. Contact support within 7 days for a full refund."
                },
              ].map((faq) => (
                <Card key={faq.q} className="overflow-hidden">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <span className="font-medium text-foreground">{faq.q}</span>
                    </div>
                    <p className="mt-2 text-muted-foreground">{faq.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* CTA */}
          <div className="mt-16 text-center">
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="pt-10 pb-10">
                <h2 className="text-2xl lg:text-3xl font-bold mb-4">Ready to Win More Grants?</h2>
                <p className="text-lg opacity-90 mb-6 max-w-xl mx-auto">
                  Join researchers and students using GrantWriter to save 10+ hours per application.
                </p>
                <Button size="lg" className="bg-primary-foreground text-primary hover:opacity-90" asChild>
                  <Link href="/auth/signup">
                    <Sparkles className="mr-2 h-4 w-4" />
                    Start Free - No Credit Card Required
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="py-8 border-t bg-muted/30">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2024 GrantWriter. All rights reserved.
        </div>
      </footer>
    </div>
  )
}