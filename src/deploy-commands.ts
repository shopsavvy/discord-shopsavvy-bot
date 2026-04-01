import { REST, Routes, SlashCommandBuilder, SlashCommandSubcommandBuilder } from "discord.js"

const commands = [
  new SlashCommandBuilder()
    .setName("shopsavvy")
    .setDescription("ShopSavvy product search and price comparison")
    .addSubcommand((sub: SlashCommandSubcommandBuilder) =>
      sub
        .setName("search")
        .setDescription("Search for products by name or keyword")
        .addStringOption((opt) => opt.setName("query").setDescription("Search query").setRequired(true))
    )
    .addSubcommand((sub: SlashCommandSubcommandBuilder) =>
      sub
        .setName("price")
        .setDescription("Compare prices across retailers")
        .addStringOption((opt) => opt.setName("identifier").setDescription("Barcode, ASIN, URL, or product name").setRequired(true))
    )
    .addSubcommand((sub: SlashCommandSubcommandBuilder) =>
      sub
        .setName("deals")
        .setDescription("Browse trending deals")
    )
    .toJSON(),
]

async function main() {
  const token = process.env.DISCORD_BOT_TOKEN
  const clientId = process.env.DISCORD_CLIENT_ID

  if (!token || !clientId) {
    console.error("DISCORD_BOT_TOKEN and DISCORD_CLIENT_ID are required")
    process.exit(1)
  }

  const rest = new REST({ version: "10" }).setToken(token)

  console.log("Registering slash commands...")

  await rest.put(Routes.applicationCommands(clientId), { body: commands })

  console.log("Slash commands registered successfully!")
}

main().catch((err) => {
  console.error("Failed to register commands:", err)
  process.exit(1)
})
