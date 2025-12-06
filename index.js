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
const token = "token"; 
let usedCommandRecently4 = new Set(); // Cooldown set

client.on("ready", () => {
    console.log("! RITZ G3N ! bot is now online"); // Updated Ready message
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

// "$free mcfa" command with cooldown, stock removal, and structured DM
client.on("messageCreate", (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;

    if (message.content.toLowerCase() === "$free mcfa") {

        // --- Cooldown Check ---
        if (usedCommandRecently4.has(message.author.id)) {
            // Updated cooldown message to reflect the new time
            message.channel.send(`Please wait for the 10-minute cooldown to finish!`).catch(console.error);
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
            const randomItem = lines[randomIndex]; // e.g., "email@example.com:password123"

            // 4. Split the item for presentation in the receipt
            const [email, password] = randomItem.split(':'); 

            // 5. Construct the professional receipt message (Vouch/Report removed)
            const receiptMessage = 
`**! RITZ G3N ! Delivery Receipt**
Thanks for using **! RITZ G3N !** Free Services!

Your MINECRAFT item has been generated successfully. 
Below are your details:
Account 1

[ Email    ] \`${email || 'N/A'}\`
[ Password ] \`${password || 'N/A'}\`
[ Full     ] \`${randomItem}\`

---

**Reminder**
Enjoy your account!`; // Simplified Reminder message


            // 6. Send the item to the user via DM
            message.author.send(receiptMessage)
                .then(() => {
                    // --- SUCCESS: Remove item and apply cooldown ---

                    // 7. Remove the item from the array of lines
                    lines.splice(randomIndex, 1);
                    
                    // 8. Join the remaining lines back into a single string with newlines
                    const newFileContent = lines.join('\n');
                    
                    // 9. Overwrite the stock.txt file with the remaining content
                    fs.writeFileSync('stock.txt', newFileContent, 'utf8');

                    // Apply Cooldown
                    usedCommandRecently4.add(message.author.id);
                    // Cooldown is 10 minutes (600000 milliseconds)
                    setTimeout(() => {
                        usedCommandRecently4.delete(message.author.id);
                    }, 600000); 

                    // Confirmation message (Brand updated)
                    message.channel.send(`✅ ${message.author}, **! RITZ G3N !** has sent you a free item and updated the stock! Check your DMs.`).catch(console.error);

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
