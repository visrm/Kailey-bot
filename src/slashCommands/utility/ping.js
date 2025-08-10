const { MessageFlags } = require("discord.js");

module.exports = {
  name: "ping",
  description: "Pong!",
  callback: (client, interaction) => {
    interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: `Pong! API Latency is ${Math.round(client.ws.ping)}ms`,
    });
  },
};
