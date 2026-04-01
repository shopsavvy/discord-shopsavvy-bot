import { ChatInputCommandInteraction, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"
import { getProductOffers, getProductSlug } from "../api"

export async function handlePrice({ interaction }: {
  interaction: ChatInputCommandInteraction
}) {
  const identifier = interaction.options.getString("identifier", true)
  await interaction.deferReply()

  try {
    const products = await getProductOffers({ identifier })

    if (products.length === 0) {
      await interaction.editReply(`No product found for "${identifier}". Try a barcode, ASIN, URL, or product name.`)
      return
    }

    const embeds: EmbedBuilder[] = []
    const rows: ActionRowBuilder<ButtonBuilder>[] = []

    for (const product of products) {
      const offers = (product.offers || [])
        .filter((o) => o.price != null)
        .sort((a, b) => (a.price || 0) - (b.price || 0))

      const embed = new EmbedBuilder()
        .setTitle(product.title || "Unknown Product")
        .setColor(0x00C853)

      if (product.images?.[0]) embed.setThumbnail(product.images[0])

      if (offers.length === 0) {
        embed.setDescription("No current prices available.")
      } else {
        const priceLines = offers.slice(0, 15).map((offer) => {
          const retailer = offer.retailer || "Unknown"
          const price = offer.price != null ? `$${offer.price.toFixed(2)}` : "N/A"
          const condition = offer.condition && offer.condition !== "New" ? ` (${offer.condition})` : ""
          return `**${retailer}**: ${price}${condition}`
        })

        embed.setDescription(priceLines.join("\n"))
        embed.setFooter({ text: `${offers.length} offer${offers.length !== 1 ? "s" : ""} found | Sorted lowest first` })
      }

      embeds.push(embed)

      const slug = getProductSlug(product)
      if (slug) {
        const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder()
            .setLabel("View on ShopSavvy")
            .setStyle(ButtonStyle.Link)
            .setURL(`https://shopsavvy.com/products/${slug}`)
        )
        rows.push(row)
      }
    }

    await interaction.editReply({
      embeds: embeds.slice(0, 10),
      components: rows.slice(0, 5),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    await interaction.editReply(`Error getting prices: ${message}`)
  }
}
