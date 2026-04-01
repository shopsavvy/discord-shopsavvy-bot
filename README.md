# ShopSavvy Discord Bot

A Discord bot that lets your server search products, compare prices across retailers, and browse trending deals — all powered by the [ShopSavvy Data API](https://shopsavvy.com/data).

## Slash Commands

- `/shopsavvy search <query>` — Search for products by name or keyword
- `/shopsavvy price <identifier>` — Compare prices across retailers (accepts barcode, ASIN, URL, or product name)
- `/shopsavvy deals` — Browse trending deals

## Features

- Rich embeds with product images, brands, categories, and pricing
- Price comparison sorted lowest first with retailer names and conditions
- Deal grades, community vote scores, and direct links to deals
- Deferred replies for API calls that take longer than 3 seconds
- "View on ShopSavvy" link buttons on results

## Setup

### 1. Create a Discord application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to the Bot tab and create a bot
4. Copy the bot token
5. Copy the Application ID (Client ID) from the General Information tab
6. Under Bot settings, enable the "applications.commands" scope

### 2. Get your ShopSavvy API key

Get an API key at [shopsavvy.com/data](https://shopsavvy.com/data).

### 3. Configure environment

```bash
export SHOPSAVVY_API_KEY="ss_live_your_key_here"
export DISCORD_BOT_TOKEN="your_discord_bot_token"
export DISCORD_CLIENT_ID="your_discord_client_id"
```

### 4. Install and deploy commands

```bash
bun install
bun run deploy-commands
```

### 5. Invite the bot to your server

Use this URL (replace `YOUR_CLIENT_ID`):

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=2048&scope=bot%20applications.commands
```

### 6. Start the bot

```bash
bun run start
```

For development with auto-reload:

```bash
bun run dev
```

## Project Structure

```
src/
  bot.ts              — Client setup, slash command routing
  api.ts              — ShopSavvy SDK client wrapper
  deploy-commands.ts  — Register slash commands with Discord
  commands/
    search.ts         — Search command handler
    price.ts          — Price command handler
    deals.ts          — Deals command handler
```

## License

MIT
