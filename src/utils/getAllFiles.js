const path = require("node:path");
const fs = require("node:fs");

module.exports = (directory, foldersOnly = false) => {
  let fileNames = [];

  const files = fs.readdirSync(directory, { withFileTypes: true });

  for (const file of files) {
    // append file path with file name
    const filePath = path.join(directory, file.name);

    //if foldersOnly = true
    if (foldersOnly) {
      if (file.isDirectory()) fileNames.push(filePath);
    } else {
      if (file.isFile()) fileNames.push(filePath);
    }
  }

  return fileNames;
};