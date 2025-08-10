/* ApplicationCommandOptionType -> For defining Command's Option's Input type
   PermissionFlagsBits -> For defining Command's permissionsRequired & botPermissions
   const {ApplicationCommandOptionType,PermissionFlagsBits} = require("discord.js");   */

module.exports = {
  name: "", // Name of command | MUST BE SAME AS FILE NAME
  description: "", // Description about the command.
  deleted: false, // Specifies if the command is deleted or not.
  devOnly: false, // Specifies if the command execution is exclusively for developers.
  testOnly: false, // Specifies if the command execution is exclusive for testServers.
  options: [], // Options of the commands.
  permissionsRequired: [], // Permissions required by the slash command user to execute command.
  botPermissions: [], // Permissions required by the bot to execute command.
  callback: (client, interaction) => {}, // Functionality of the command
};
