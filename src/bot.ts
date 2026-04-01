import { Client, GatewayIntentBits } from "discord.js"
import { handleSearch } from "./commands/search"
import { handlePrice } from "./commands/price"
import { handleDeals } from "./commands/deals"

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
})

client.once("ready", () => {
  console.log(`ShopSavvy Discord bot logged in as ${client.user?.tag}`)
})

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return
  if (interaction.commandName !== "shopsavvy") return

  const subcommand = interaction.options.getSubcommand()

  switch (subcommand) {
    case "search":
      await handleSearch({ interaction })
      break
    case "price":
      await handlePrice({ interaction })
      break
    case "deals":
      await handleDeals({ interaction })
      break
    default:
      await interaction.reply("Unknown command. Use `/shopsavvy search`, `/shopsavvy price`, or `/shopsavvy deals`.")
  }
})

const token = process.env.DISCORD_BOT_TOKEN
if (!token) {
  console.error("DISCORD_BOT_TOKEN is required")
  process.exit(1)
}

client.login(token)
