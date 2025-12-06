const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const token = "token"; 
let usedCommandRecently4 = new Set();

client.on("ready", () => {
    console.log("gen bot is now online");
});

// "hello" command
client.on("messageCreate", (message) => {
    if (message.author.bot) return;

    if (message.content === "hello") {
        message.author.send("hi bud");
    }
});

// "$free mcfa" command with cooldown + random DM
client.on("messageCreate", (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;

    if (message.content === "$free mcfa") {

        if (usedCommandRecently4.has(message.author.id)) {
            message.channel.send("Cooldown Message");
        } else {
            usedCommandRecently4.add(message.author.id);
            setTimeout(() => {
                usedCommandRecently4.delete(message.author.id);
            }, 10000);

            const string = `test1
test2
test3
test4`;

            const words = string.split("\n");
            const random = words[Math.floor(Math.random() * words.length)];

            message.author.send(random);
        }
    }
});

client.login(token);
