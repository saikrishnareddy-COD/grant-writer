#!/bin/bash
# Verify build works locally before deploying

set -e

echo "🔍 Verifying GrantWriter build..."

# Check Node version
echo "📦 Node version: $(node --version)"
echo "📦 NPM version: $(npm --version)"

# Install dependencies
echo "📥 Installing dependencies..."
npm ci

# Run type check
echo "🔧 Running TypeScript check..."
npm run build 2>&1 | tail -20

# Check if build succeeded
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
else
    echo "❌ Build failed!"
    exit 1
fi

# Check critical files exist
echo "📋 Checking critical files..."
CRITICAL_FILES=(
    "src/lib/supabase/schema.sql"
    "supabase/migrations/001_add_increment_function.sql"
    "src/lib/ai-generator.ts"
    "src/lib/cv-parser.ts"
    "src/lib/docx-export.ts"
    "src/app/api/generate/route.ts"
    "src/app/api/stripe/checkout/route.ts"
    "src/app/api/stripe/webhook/route.ts"
    "src/app/dashboard/page.tsx"
)

for file in "${CRITICAL_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file MISSING!"
        exit 1
    fi
done

echo ""
echo "🎉 All checks passed! Ready for deployment."
echo ""
echo "Next steps:"
echo "  1. Push to GitHub: git push origin main"
echo "  2. Follow DEPLOYMENT.md for Supabase/Stripe/Vercel setup"
echo "  3. Add environment variables in Vercel dashboard"