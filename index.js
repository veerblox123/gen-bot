const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("fs"); // Required for file operations

// Initialize the Discord Client with necessary intents
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// IMPORTANT: Replace "token" with your actual bot token
const token = "MTQ0NjQ4MTgxNDcwMDE2MzIxNQ.GBV-2N.kRlucmcYoYzfj0lYLMw8TTR9WSpw64tsjv9xo0"; 
let usedCommandRecently4 = new Set(); // Cooldown set

client.on("ready", () => {
    console.log("gen bot is now online");
});

// "hello" command
client.on("messageCreate", (message) => {
    if (message.author.bot) return;

    if (message.content.toLowerCase() === "hello") {
        message.author.send("hi bud").catch(error => {
            console.error(`Could not send DM to ${message.author.tag} for 'hello':\n`, error);
        });
    }
});

// "$free mcfa" command with cooldown and stock removal
client.on("messageCreate", (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;

    if (message.content.toLowerCase() === "$free mcfa") {

        // --- Cooldown Check ---
        if (usedCommandRecently4.has(message.author.id)) {
            message.channel.send(`Please wait for the cooldown to finish!`).catch(console.error);
            return;
        }

        // --- Execute Command Logic ---
        try {
            // 1. Read the file content
            const fileContent = fs.readFileSync('stock.txt', 'utf8');

            // 2. Split content into lines and filter out any empty lines
            const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== ''); 

            if (lines.length === 0) {
                message.channel.send("❌ Error: The stock file is empty. Please notify an admin.").catch(console.error);
                return; 
            }

            // 3. Select a random index and the corresponding item
            const randomIndex = Math.floor(Math.random() * lines.length);
            const randomItem = lines[randomIndex];

            // 4. Send the item to the user via DM
            message.author.send(`Your free account is: \`\`\`${randomItem}\`\`\``)
                .then(() => {
                    // --- SUCCESS: Remove item and apply cooldown ---

                    // 5. Remove the item from the array of lines
                    lines.splice(randomIndex, 1);
                    
                    // 6. Join the remaining lines back into a single string with newlines
                    const newFileContent = lines.join('\n');
                    
                    // 7. Overwrite the stock.txt file with the remaining content
                    fs.writeFileSync('stock.txt', newFileContent, 'utf8');

                    // Apply Cooldown
                    usedCommandRecently4.add(message.author.id);
                    setTimeout(() => {
                        usedCommandRecently4.delete(message.author.id);
                    }, 10000); // 10-second cooldown

                    // Confirmation message
                    message.channel.send(`✅ ${message.author}, I've sent you a free item and updated the stock! Check your DMs.`).catch(console.error);

                })
                .catch(error => {
                    // Failed to send DM (DMs blocked or closed)
                    console.error(`Could not send DM to ${message.author.tag}. Item was not removed from stock.\n`, error);
                    message.channel.send(`❌ ${message.author}, I couldn't send you the item! Please ensure your DMs are open. The item was NOT removed from stock.`);
                });

        } catch (err) {
            // File reading/writing error
            console.error("Error with stock.txt operation:", err);
            message.channel.send("❌ Fatal Error: An error occurred while accessing the stock file. Please notify an admin.");
        }
    }
});

// Log in to Discord
client.login(token);
