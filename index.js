const { createCanvas } = require("canvas");
const WordCloud = require("node-wordcloud")();
const fs = require("fs");

const main = async () => {
  const words = await loadWords();
  await generateRandomWordCloud(words);
};

const loadWords = async () => {
  const file = fs.readFileSync("./words.txt", "utf8");
  const lines = file.split("\n").filter((line) => line.length > 0);
  return lines;
};

const generateRandomWordCloud = async (words) => {
  // Array of words [text: String, weight: Number][]
  const timeNow = new Date().toISOString().replaceAll(":", "-");
  fs.mkdirSync(`./images/${timeNow}`);
  const min = 129;
  const max = 132; // words.length;
  for (let i = min; i < max; i++) {
    const list = words.map((word, index) =>
      index === i ? [word, 150] : [word, Math.floor(Math.random() * 20)],
    );
    // move the record to be the first, so it's drawn first...
    const mainRecord = list[i];
    list.splice(i, 1);
    list.unshift(mainRecord);

    const filename = `./images/${timeNow}/${i}-${words[i].split(" ").join("-")}.png`;
    await createWordCloud(list, filename);
  }
};

const createWordCloud = async (list, filename, rotate) => {
  const canvas = createCanvas(3840, 2160);

  const wordcloud = WordCloud(canvas, {
    list,
    sizeRange: [42, 280],
    fontFamily: '"American Typewriter"',
    //minRotation: 0,
    //maxRotation: 0,
    rotateRatio: 0,
    backgroundColor: "#000000",
    shape: "circle",
    color: (word, weight) => {
      if (weight >= 80) return "#ffffff";
      return "#bbbbbb";
    },
    fontWeight: (word, weight) => {
      if (weight >= 80) return 600;
      return 400;
    },
  });

  // you should call draw() to draw the wordcloud manually
  wordcloud.draw();

  const buffer = canvas.toBuffer();
  try {
    await fs.writeFileSync(filename, buffer);
    //await fs.writeFile("./test.png", buffer);
    console.log(`Saved ${filename}`);
  } catch (err) {
    console.error(err);
  }
};

main().then().catch(console.error);
