import { createResponder, ResponderType } from "#base";
import { Colors, EmbedBuilder } from "discord.js";
import { AternosCliente } from "../../aternos.js";
import { ServerConteiner } from "../containers/server.js";

createResponder({
  customId: "server:start/:id",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({
    id: params.id,
  }),
  async run(interaction, { id }) {
    const server = AternosCliente.server(id);

    await interaction.deferUpdate();

    const onProgress = async (message: string) => {
      const embed = new EmbedBuilder()
        .setColor(Colors.Aqua)
        .setDescription(message);
      try {
        await interaction.editReply({ embeds: [embed], components: [] });
      } catch (e) {
        console.error("Failed to edit reply with progress", e);
      }
    };

    try {
      await server.start(onProgress);
      await interaction.editReply(await ServerConteiner(id));
    } catch (error) {
      await interaction.editReply(await ServerConteiner(id));
    }
  },
});
