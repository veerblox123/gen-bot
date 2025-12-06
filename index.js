const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("fs"); 

// *** IMPORTANT: PresenceIntent is required to read user activity/status ***
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildPresences // REQUIRED FOR STATUS CHECKING
    ]
});

const token = "MTQ0NjQ4MTgxNDcwMDE2MzIxNQ.GBV-2N.kRlucmcYoYzfj0lYLMw8TTR9WSpw64tsjv9xo0"; 
let usedCommandRecently4 = new Set(); 
// Access tracking set is no longer needed since we are checking the actual presence now

// --- Channel and Role IDs ---
const ACCESS_CHANNEL_ID = '1446436701848473690';
const GEN_CHANNEL_ID = '1446436966735544341';
const VERIFIED_ROLE_ID = '1446774555921088653'; 
const BRAND_NAME = '! RITZ G3N !';
const STATUS_STRING = ".gg/K3M6spK2N9 : The Best Free Minecraft Generator"; // String to check for
// ----------------------------

client.on("ready", () => {
    console.log(`${BRAND_NAME} bot is now online`); 
});

// "hello" command (Restricted to ACCESS_CHANNEL_ID)
client.on("messageCreate", (message) => {
    if (message.author.bot) return;
    if (message.channel.id !== ACCESS_CHANNEL_ID) return;

    if (message.content.toLowerCase() === "hello") {
        message.author.send("hi bud").catch(error => {
            console.error(`Could not send DM to ${message.author.tag} for 'hello':\n`, error);
        });
    }
});

// --- COMMAND: !access (Sends Instructions for Presence Check) ---
client.on("messageCreate", (message) => {
    if (message.author.bot) return;
    if (message.channel.id !== ACCESS_CHANNEL_ID) return;

    if (message.content.toLowerCase() === "!access") {
        const member = message.member;
        
        if (member.roles.cache.has(VERIFIED_ROLE_ID)) {
             message.channel.send(`**Status Confirmed!** You already have the necessary role. Access the generator in <#${GEN_CHANNEL_ID}>.`);
            return;
        }

        const accessMessage = 
`**How To Access The Free Generator?**
It’s pretty easy! Follow the steps below:
- Start a **Custom Status** (or "Playing" activity) containing the exact string: \`${STATUS_STRING}\`
- Make sure your status is set to **Online** or **Idle** (not Invisible).
- Once done, type \`!verify\` here to gain the <@&${VERIFIED_ROLE_ID}> role and access the generator.

---
**Note**
- Copy the given string exactly as it is.
- If you still have issues, type \`$cstatus\` in ⁠<#${message.channel.id}> for assistance.`;
        
        message.channel.send(accessMessage);
    }
});

// --- COMMAND: !verify (Checks Custom Status and Grants Role) ---
client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (message.channel.id !== ACCESS_CHANNEL_ID) return;

    if (message.content.toLowerCase() === "!verify") {
        const member = message.member;
        
        if (member.roles.cache.has(VERIFIED_ROLE_ID)) {
             message.channel.send(`✅ You are already verified and have the role! Access the generator in <#${GEN_CHANNEL_ID}>.`);
            return;
        }

        // --- STATUS CHECK IMPLEMENTATION ---
        
        // 1. Fetch the user's presence data
        const presence = member.presence;
        
        let statusFound = false;

        if (presence && presence.activities) {
            // 2. Iterate through all current activities (Playing, Streaming, Custom Status, etc.)
            for (const activity of presence.activities) {
                // Check if the activity name or state contains the required string
                const activityText = activity.state || activity.name || '';
                
                if (activityText.includes(STATUS_STRING)) {
                    statusFound = true;
                    break;
                }
            }
        }
        
        // --- GRANT ROLE IF STATUS FOUND ---
        if (statusFound) {
            try {
                await member.roles.add(VERIFIED_ROLE_ID);

                message.channel.send(`✅ Success! Status Verified. You have been given the <@&${VERIFIED_ROLE_ID}> role. You can now access the generator in <#${GEN_CHANNEL_ID}>.`);

            } catch (error) {
                console.error(`Failed to assign role ${VERIFIED_ROLE_ID}:`, error);
                message.channel.send(`❌ **Status Check Failed** - The bot could not assign your role. Please ensure the bot has permission to manage roles.`);
            }
        } else {
            // --- FAILURE: Status String not found ---
            message.channel.send(`❌ **Status Check Failed.** Add \`${STATUS_STRING}\` to your **Custom Status** and ensure you are not Invisible, then try \`!verify\` again!`);
        }
    }
});

// "$free mcfa" command (Restricted to GEN_CHANNEL_ID + Role Check + Cooldown + Stock Removal)
client.on("messageCreate", (message) => {
    if (message.author.bot) return;

    if (message.channel.id !== GEN_CHANNEL_ID) return;
    
    // --- RESTRICTION: Only allow command if user has the VERIFIED_ROLE_ID ---
    if (!message.member.roles.cache.has(VERIFIED_ROLE_ID)) {
        message.channel.send(`❌ You must be verified to use the generator. Go to <#${ACCESS_CHANNEL_ID}> and type \`!access\` for instructions.`);
        return;
    }

    if (message.content.toLowerCase() === "$free mcfa") {

        // --- Cooldown Check ---
        if (usedCommandRecently4.has(message.author.id)) {
            message.channel.send(`Please wait for the 10-minute cooldown to finish!`).catch(console.error);
            return;
        }

        // --- Execute Command Logic ---
        try {
            const fileContent = fs.readFileSync('stock.txt', 'utf8');
            const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== ''); 

            if (lines.length === 0) {
                message.channel.send("❌ Error: The stock is currently empty. Please notify an admin.").catch(console.error);
                return; 
            }

            const randomIndex = Math.floor(Math.random() * lines.length);
            const randomItem = lines[randomIndex]; 
            const [email, password] = randomItem.split(':'); 

            const receiptMessage = 
`**${BRAND_NAME} Delivery Receipt**
Thanks for using **${BRAND_NAME}** Free Services!

Your MINECRAFT item has been generated successfully. 
Below are your details:
Account 1

[ Email    ] \`${email || 'N/A'}\`
[ Password ] \`${password || 'N/A'}\`
[ Full     ] \`${randomItem}\`

---

**Reminder**
Enjoy your account!`;

            message.author.send(receiptMessage)
                .then(() => {
                    // --- SUCCESS: Remove item and apply cooldown ---
                    lines.splice(randomIndex, 1);
                    const newFileContent = lines.join('\n');
                    fs.writeFileSync('stock.txt', newFileContent, 'utf8');

                    usedCommandRecently4.add(message.author.id);
                    setTimeout(() => {
                        usedCommandRecently4.delete(message.author.id);
                    }, 600000); 

                    message.channel.send(`✅ ${message.author}, **${BRAND_NAME}** has sent you a free item and updated the stock! Check your DMs.`).catch(console.error);

                })
                .catch(error => {
                    console.error(`Could not send DM to ${message.author.tag}. Item was not removed from stock.\n`, error);
                    message.channel.send(`❌ ${message.author}, I couldn't send you the item! Please ensure your DMs are open. The item was NOT removed from stock.`);
                });

        } catch (err) {
            console.error("Error with stock.txt operation:", err);
            message.channel.send("❌ Fatal Error: An error occurred while accessing the stock file. Please notify an admin.");
        }
    }
});

client.login(token);
