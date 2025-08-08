module.exports = {
  name: "ping",
  description: 'Provides "Ping!"',
  callback: (client, interaction) => {
    interaction.reply(`Pong! API Latency is ${Math.round(client.ws.ping)}ms`);
  },
};
