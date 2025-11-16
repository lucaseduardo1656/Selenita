import { createResponder, ResponderType } from "#base";
import { ServerConteiner } from "../containers/server.js";


createResponder({
  customId: "server/:id",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({
    id: params.id,
  }),
  async run(interaction, { id }) {
    await interaction.update(await ServerConteiner(id));
  },
});

