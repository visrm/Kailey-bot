const { ActivityType } = require("discord.js");

module.exports = async (client) => {
  // Manage Activity status of application
  let currentId = 0;
  const statuses = [
    {
      id: 0,
      name: "with catnips ≽^•༚• ྀི≼",
      type: ActivityType.Playing,
    },
    {
      id: 1,
      name: "✩ ♬ ₊.🎧⋆☾⋆⁺₊✧",
      type: ActivityType.Listening,
    },
  ];

  client.user.setActivity(statuses[currentId].name, {
    type: statuses[currentId].type,
  });

  setInterval(() => {
    let randomId = Math.floor(Math.random() * statuses.length);

    if (randomId === currentId) {
      randomId = Math.floor(Math.random() * statuses.length);
    } else {
      client.user.setActivity(statuses[randomId].name, {
        type: statuses[randomId].type,
      });
    }

    currentId = randomId;
  }, 100000); // 10 minutes
};
