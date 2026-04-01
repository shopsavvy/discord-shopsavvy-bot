import { ChatInputCommandInteraction, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"
import { getDeals } from "../api"

export async function handleDeals({ interaction }: {
  interaction: ChatInputCommandInteraction
}) {
  await interaction.deferReply()

  try {
    const deals = await getDeals({ limit: 5 })

    if (deals.length === 0) {
      await interaction.editReply("No deals available right now. Check back soon!")
      return
    }

    const embeds: EmbedBuilder[] = []
    const rows: ActionRowBuilder<ButtonBuilder>[] = []

    for (const deal of deals) {
      const grade = `${deal.grade.letter}${deal.grade.suffix || ""}`
      const currentPrice = `$${deal.pricing.current.toFixed(2)}`
      const originalPrice = deal.pricing.original ? ` ~~$${deal.pricing.original.toFixed(2)}~~` : ""
      const emoji = deal.emoji || ""

      const embed = new EmbedBuilder()
        .setTitle(`${emoji} ${deal.title}`)
        .setColor(0x00C853)
        .addFields(
          { name: "Grade", value: grade, inline: true },
          { name: "Price", value: `${currentPrice}${originalPrice}`, inline: true },
          { name: "Retailer", value: deal.retailer.name, inline: true },
        )
        .setFooter({ text: `${deal.votes.score > 0 ? "+" : ""}${deal.votes.score} votes | ${deal.comment_count} comments` })

      if (deal.image?.url) embed.setThumbnail(deal.image.url)
      if (deal.description) embed.setDescription(deal.description.slice(0, 200))

      embeds.push(embed)
    }

    // Add buttons for all deals (max 5 per row, max 5 rows)
    const buttonRow = new ActionRowBuilder<ButtonBuilder>()
    for (const deal of deals.slice(0, 5)) {
      const label = deal.title.length > 50 ? deal.title.slice(0, 47) + "..." : deal.title
      buttonRow.addComponents(
        new ButtonBuilder()
          .setLabel(label.slice(0, 80))
          .setStyle(ButtonStyle.Link)
          .setURL(deal.url)
      )
    }
    rows.push(buttonRow)

    await interaction.editReply({
      content: "Trending deals:",
      embeds: embeds.slice(0, 10),
      components: rows,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    await interaction.editReply(`Error fetching deals: ${message}`)
  }
}
