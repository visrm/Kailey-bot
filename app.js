// Require the necessary discord.js classes
const { Client, IntentsBitField, Partials, Collection } = require("discord.js");
const eventHandler = require("./src/handlers/eventHandler.js");
require("dotenv").config({});

// Create a new client instance
const client = new Client({
  intents: [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent,
    IntentsBitField.Flags.GuildMembers,
  ],
  partials: [
    Partials.GuildMember,
    Partials.Channel,
    Partials.Message,
    Partials.User,
  ],
});

client.commands = new Collection();

eventHandler(client);

// Log in to Discord with your client's token
client.login(process.env.DISCORD_BOT_TOKEN);
