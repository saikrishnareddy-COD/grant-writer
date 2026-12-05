import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import Stripe from "stripe"

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-11-18.endive",
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("stripe-signature")!

    const stripe = getStripe()
    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message)
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const supabase = await createClient()

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.user_id
        const tier = session.metadata?.tier

        if (userId && tier) {
          await supabase
            .from("users")
            .update({
              tier,
              stripe_subscription_id: session.subscription as string,
              stripe_subscription_status: "active",
              applications_limit: tier === "pro" ? 999 : 10,
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId)
        }
        break
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription
        const userId = subscription.metadata?.user_id
        const tier = subscription.metadata?.tier

        if (userId) {
          await supabase
            .from("users")
            .update({
              stripe_subscription_status: subscription.status,
              tier: subscription.status === "active" ? (tier || "free") : "free",
              applications_limit: subscription.status === "active" ? (tier === "pro" ? 999 : 10) : 1,
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId)
        }
        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription
        const userId = subscription.metadata?.user_id

        if (userId) {
          await supabase
            .from("users")
            .update({
              tier: "free",
              stripe_subscription_id: null,
              stripe_subscription_status: "canceled",
              applications_limit: 1,
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId)
        }
        break
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice & { subscription?: string }
        const subscriptionId = invoice.subscription
        let userId: string | null = null

        if (subscriptionId) {
          const stripe = getStripe()
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          userId = subscription.metadata?.user_id || null
        }

        if (userId) {
          await supabase
            .from("users")
            .update({
              stripe_subscription_status: "past_due",
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId)
        }
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Webhook error:", error)
    return NextResponse.json(
      { error: error.message || "Webhook handler failed" },
      { status: 500 }
    )
  }
}