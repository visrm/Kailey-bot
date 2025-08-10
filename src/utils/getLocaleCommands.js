const path = require("node:path");
const getAllFiles = require("./getAllFiles.js");

module.exports = (exceptions = []) => {
  let localCommands = [];
  const commandCategories = getAllFiles(
    path.join(__dirname, "..", "slashCommands"),
    true
  );
  for (const commandCategory of commandCategories) {
    const commandFiles = getAllFiles(commandCategory);

    for (const commandFile of commandFiles) {
      const commandObject = require(commandFile);

      if (exceptions.includes(commandObject.name)) continue;

      localCommands.push(commandObject);
    }
  }

  return localCommands;
};
