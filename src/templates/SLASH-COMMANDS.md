# TEMPLATE

### IMPORTS

---

Some of the commonly used class/objects from "discord.js" library

```
const { ApplicationCommandOptionType, PermissionFlagsBits } = require("discordjs");
```

- `ApplicationCommandOptionType` -> For defining Command's Option's Input type.

- `PermissionFlagsBits` -> For defining Command's permissionsRequired & botPermissions

### BODY

---

```
module.exports = {
  // Name of command | MUST BE SAME AS FILE NAME
  name: "",

  // Description about the command.
  description: "",

  // Specifies if the command is deleted or not.
  deleted: false,

  // Specifies if the command execution is exclusively for developers.
  devOnly: false,

  // Specifies if the command execution is exclusive for testServers.
  testOnly: false,

  // Options of the commands.
  options: [],

  // Permissions required by the slash command user to execute command.
  permissionsRequired: [],

  // Permissions required by the bot to execute command.
  botPermissions: [],

  // Functionality of the command
  callback: (client, interaction) => {},
};
```
