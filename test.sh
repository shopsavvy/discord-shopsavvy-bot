#!/bin/bash
set -e

echo "=== ShopSavvy Discord Bot Tests ==="

if [ "$1" = "--integration" ]; then
  echo "Running integration tests (requires SHOPSAVVY_API_KEY, DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID)..."

  if [ -z "$SHOPSAVVY_API_KEY" ]; then
    echo "FAIL: SHOPSAVVY_API_KEY is not set"
    exit 1
  fi
  if [ -z "$DISCORD_BOT_TOKEN" ]; then
    echo "FAIL: DISCORD_BOT_TOKEN is not set"
    exit 1
  fi
  if [ -z "$DISCORD_CLIENT_ID" ]; then
    echo "FAIL: DISCORD_CLIENT_ID is not set"
    exit 1
  fi

  echo "PASS: Environment variables are set"
  echo "Integration tests require a running bot instance. Start with: bun run start"
else
  echo "Running structural tests..."

  # Check required files exist
  for file in package.json tsconfig.json README.md LICENSE .gitignore src/bot.ts src/api.ts src/deploy-commands.ts src/commands/search.ts src/commands/price.ts src/commands/deals.ts; do
    if [ ! -f "$file" ]; then
      echo "FAIL: Missing required file: $file"
      exit 1
    fi
    echo "PASS: $file exists"
  done

  # Check package.json has required dependencies
  if ! grep -q '"@shopsavvy/sdk"' package.json; then
    echo "FAIL: package.json missing @shopsavvy/sdk dependency"
    exit 1
  fi
  echo "PASS: @shopsavvy/sdk dependency present"

  if ! grep -q '"discord.js"' package.json; then
    echo "FAIL: package.json missing discord.js dependency"
    exit 1
  fi
  echo "PASS: discord.js dependency present"

  # Check TypeScript syntax
  if command -v bun &> /dev/null; then
    if bunx tsc --noEmit 2>/dev/null; then
      echo "PASS: TypeScript compiles successfully"
    else
      echo "FAIL: TypeScript compilation failed"
      exit 1
    fi
  else
    echo "SKIP: bun not available for TypeScript check"
  fi

  # Check bot.ts imports discord.js
  if ! grep -q 'discord.js' src/bot.ts; then
    echo "FAIL: bot.ts does not import from discord.js"
    exit 1
  fi
  echo "PASS: bot.ts imports discord.js"

  # Check api.ts imports SDK
  if ! grep -q '@shopsavvy/sdk' src/api.ts; then
    echo "FAIL: api.ts does not import @shopsavvy/sdk"
    exit 1
  fi
  echo "PASS: api.ts imports @shopsavvy/sdk"

  # Check command handlers exist and use EmbedBuilder
  for cmd in search price deals; do
    if ! grep -q 'EmbedBuilder' "src/commands/$cmd.ts"; then
      echo "FAIL: src/commands/$cmd.ts does not use EmbedBuilder"
      exit 1
    fi
    echo "PASS: src/commands/$cmd.ts uses EmbedBuilder"
  done

  # Check deferReply is used in command handlers
  for cmd in search price deals; do
    if ! grep -q 'deferReply' "src/commands/$cmd.ts"; then
      echo "FAIL: src/commands/$cmd.ts does not use deferReply"
      exit 1
    fi
    echo "PASS: src/commands/$cmd.ts uses deferReply"
  done

  # Check slash commands are defined in deploy-commands.ts
  if ! grep -q 'shopsavvy' src/deploy-commands.ts; then
    echo "FAIL: deploy-commands.ts does not define shopsavvy command"
    exit 1
  fi
  echo "PASS: deploy-commands.ts defines shopsavvy command"

  echo ""
  echo "All structural tests passed!"
fi
