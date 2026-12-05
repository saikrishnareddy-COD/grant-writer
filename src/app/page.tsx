import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, ArrowRight, CheckCircle, Shield, Clock, Users, FileText, Brain } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 inline-flex items-center gap-2">
              <Sparkles className="h-3 w-3" />
              <span>Now in Beta - Free for Early Users</span>
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight mb-6">
              Win More Grants with{" "}
              <span className="text-primary">AI-Powered Applications</span>
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Transform your CV into winning grant applications in minutes, not weeks. 
              Specialized for NSF GRFP, NIH F31, Fulbright, and university internal grants.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto" asChild>
                <Link href="/auth/signup">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Start Free Application
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
                <Link href="#how-it-works">
                  See How It Works
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              No credit card required · 1 free application · Cancel anytime
            </p>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 border-y border-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary">50+</div>
              <div className="text-sm text-muted-foreground">Funders Supported</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">10x</div>
              <div className="text-sm text-muted-foreground">Faster Applications</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">94%</div>
              <div className="text-sm text-muted-foreground">User Satisfaction</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">$2M+</div>
              <div className="text-sm text-muted-foreground">Grants Won by Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From CV to complete application in 3 simple steps
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="relative">
              <div className="absolute -top-3 left-8 bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg">1</div>
              <CardHeader>
                <CardTitle>Upload Your CV</CardTitle>
                <CardDescription>Drag & drop your PDF, DOCX, or paste text</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Auto-extracts education, publications, experience</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Parses skills, awards, and references</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Editable review before generating</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="relative">
              <div className="absolute -top-3 left-8 bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg">2</div>
              <CardHeader>
                <CardTitle>Select Your Funder</CardTitle>
                <CardDescription>Choose from templates or create custom</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> NSF GRFP, NIH F31, Fulbright, Internal</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Pre-loaded word limits & review criteria</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Paste funder requirements for custom grants</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="relative">
              <div className="absolute -top-3 left-8 bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg">3</div>
              <CardHeader>
                <CardTitle>Generate & Export</CardTitle>
                <CardDescription>AI writes tailored application sections</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Section-by-section generation</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Real-time word count tracking</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Export to formatted DOCX</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Built for Grant Writers</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Every feature designed to help you win funding
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Brain, title: "Funder-Specific AI", desc: "Prompts tailored to NSF, NIH, Fulbright review criteria — not generic ChatGPT output." },
              { icon: FileText, title: "Word Count Tracking", desc: "Real-time counters per section with funder limits. Never exceed limits again." },
              { icon: Shield, title: "Your Data Stays Yours", desc: "CV and applications encrypted. Never used to train models. Delete anytime." },
              { icon: Clock, title: "Save 10+ Hours", desc: "Go from blank page to complete draft in 15 minutes. Focus on refining, not writing." },
              { icon: Users, title: "Team Collaboration", desc: "Pro tier: Share with advisors, co-PIs, and mentors for review workflows." },
              { icon: Sparkles, title: "Iterative Refinement", desc: "Highlight any section, give feedback, AI rewrites instantly. Like a co-writer." },
            ].map((feature) => (
              <Card key={feature.title} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <feature.icon className="h-10 w-10 text-primary mb-3" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Funders Supported */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Funders Supported</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Pre-configured templates with exact word limits and review criteria
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "NSF GRFP", desc: "Graduate Research Fellowship", sections: 3, criteria: 2, badge: "Free Tier" },
              { name: "NIH F31", desc: "Predoctoral Fellowship", sections: 3, criteria: 5, badge: "Pro" },
              { name: "Fulbright", desc: "US Student Program", sections: 2, criteria: 5, badge: "Pro" },
              { name: "University Internal", desc: "Generic internal grants", sections: 4, criteria: 4, badge: "Free Tier" },
            ].map((funder) => (
              <Card key={funder.name}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{funder.name}</CardTitle>
                    <Badge variant={funder.badge === "Free Tier" ? "success" : "default"}>{funder.badge}</Badge>
                  </div>
                  <CardDescription>{funder.desc}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Required Sections</span>
                    <span className="font-medium">{funder.sections}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Review Criteria</span>
                    <span className="font-medium">{funder.criteria}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start free. Upgrade when you need more applications.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: "Free",
                price: "$0",
                period: "/month",
                features: ["1 application/month", "2 funders (NSF GRFP, Internal)", "Basic templates", "Watermarked export"],
                cta: "Start Free",
                highlight: false,
              },
              {
                name: "Student",
                price: "$30",
                period: "/month",
                features: ["10 applications/month", "All funders + custom", "Clean DOCX export", "Priority support", "Iterative refinement"],
                cta: "Get Started",
                highlight: true,
                popular: true,
              },
              {
                name: "Pro",
                price: "$50",
                period: "/month",
                features: ["Unlimited applications", "All funders + custom", "Team seats (3)", "Advisor review workflow", "API access (coming soon)"],
                cta: "Upgrade to Pro",
                highlight: false,
              },
            ].map((plan) => (
              <Card key={plan.name} className={`relative ${plan.highlight ? "border-primary shadow-lg" : ""}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="mt-2 flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full" 
                    variant={plan.highlight ? "default" : "outline"}
                    asChild
                  >
                    <Link href="/auth/signup">{plan.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 text-center">
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="pt-12 pb-12">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to Win Your Next Grant?</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
                Join hundreds of graduate students and researchers using GrantWriter to save time and win funding.
              </p>
              <Button size="lg" className="bg-primary-foreground text-primary hover:opacity-90" asChild>
                <Link href="/auth/signup">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Start Your Free Application
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold mb-4">GrantWriter</h3>
              <p className="text-sm text-muted-foreground">
                AI-powered grant applications for researchers and students.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/pricing" className="hover:text-foreground">Pricing</a></li>
                <li><a href="/funders" className="hover:text-foreground">Funders</a></li>
                <li><a href="/templates" className="hover:text-foreground">Templates</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/about" className="hover:text-foreground">About</a></li>
                <li><a href="/blog" className="hover:text-foreground">Blog</a></li>
                <li><a href="/careers" className="hover:text-foreground">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/privacy" className="hover:text-foreground">Privacy</a></li>
                <li><a href="/terms" className="hover:text-foreground">Terms</a></li>
                <li><a href="/security" className="hover:text-foreground">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            © 2024 GrantWriter. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}