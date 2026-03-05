module.exports = async (client, guildId) => {
  let applicationCommands = await client.application.commands;

  if (guildId) {
    const guild = await client.guilds.fetch(guildId);
    applicationCommands = guild.commands;
  } 

  await applicationCommands.fetch();
  return applicationCommands;
};