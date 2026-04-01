import { ChatInputCommandInteraction, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"
import { searchProducts, getProductSlug } from "../api"

export async function handleSearch({ interaction }: {
  interaction: ChatInputCommandInteraction
}) {
  const query = interaction.options.getString("query", true)
  await interaction.deferReply()

  try {
    const products = await searchProducts({ query, limit: 5 })

    if (products.length === 0) {
      await interaction.editReply(`No products found for "${query}". Try a different search term.`)
      return
    }

    const embeds: EmbedBuilder[] = []
    const rows: ActionRowBuilder<ButtonBuilder>[] = []

    for (const product of products) {
      const embed = new EmbedBuilder()
        .setTitle(product.title || "Unknown Product")
        .setColor(0x00C853)

      if (product.brand) embed.addFields({ name: "Brand", value: product.brand, inline: true })
      if (product.category) embed.addFields({ name: "Category", value: product.category, inline: true })
      if (product.images?.[0]) embed.setThumbnail(product.images[0])

      const identifier = product.shopsavvy || product.barcode || product.amazon || ""
      if (identifier) {
        embed.setFooter({ text: `ID: ${identifier}` })
      }

      embeds.push(embed)
    }

    // Add a button row for the first product with a link
    const firstProduct = products[0]
    const slug = getProductSlug(firstProduct)
    if (slug) {
      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setLabel("View on ShopSavvy")
          .setStyle(ButtonStyle.Link)
          .setURL(`https://shopsavvy.com/products/${slug}`)
      )
      rows.push(row)
    }

    await interaction.editReply({
      content: `Found ${products.length} result${products.length !== 1 ? "s" : ""} for "${query}":`,
      embeds: embeds.slice(0, 10),
      components: rows,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    await interaction.editReply(`Error searching products: ${message}`)
  }
}
