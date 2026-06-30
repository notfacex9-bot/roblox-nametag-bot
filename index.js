const { Client, GatewayIntentBits } = require("discord.js");
const express = require("express");

const app = express();
app.use(express.json());

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

const nombres = {};
const PREFIX = "!";

client.on("ready", () => {
    console.log(`✅ Bot conectado como ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === "setnombre") {
        if (args.length < 2) {
            return message.reply("❌ Uso correcto: `!setnombre [userId] [nombre custom]`");
        }
        const userId = args[0];
        const nombreCustom = args.slice(1).join(" ");
        nombres[userId] = nombreCustom;
        message.reply(`✅ Nombre asignado: **${nombreCustom}** al userId \`${userId}\``);
    }

    if (command === "borrar") {
        const userId = args[0];
        if (nombres[userId]) {
            delete nombres[userId];
            message.reply(`🗑️ Nombre borrado para el userId \`${userId}\``);
        } else {
            message.reply(`❌ Ese userId no tiene nombre asignado.`);
        }
    }

    if (command === "lista") {
        const lista = Object.entries(nombres);
        if (lista.length === 0) return message.reply("📋 No hay nombres asignados.");
        const texto = lista.map(([id, nombre]) => `\`${id}\` → **${nombre}**`).join("\n");
        message.reply("📋 **Nombres asignados:**\n" + texto);
    }
});

app.get("/getnombre/:userId", (req, res) => {
    const userId = req.params.userId;
    const nombre = nombres[userId] || null;
    res.json({ nombre });
});

app.listen(3000, () => {
    console.log("🌐 Servidor HTTP corriendo en puerto 3000");
});

client.login(process.env.BOT_TOKEN);
