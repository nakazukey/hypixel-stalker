# 🎮 Hypixel Online Tracker & Notification Bot

A Discord integration and tracking bot for the **Hypixel Network**. This tool monitors player online status, sends automated in-game party invitations when tracked players log in, and dispatches real-time notification pings to a Discord channel via Webhooks.

---

## 📌 What It Does

* **Player Status Tracking:** Continuously monitors the online/offline status of specified Minecraft players on Hypixel.
* **Discord Webhook Notifications:** Sends real-time alert messages with role pings whenever a tracked user logs on.
* **Automated Party Invites:** Automatically issues in-game `/p invite <username>` commands from a dedicated Microsoft/Minecraft account when target players are detected online.
* **JSON Configuration:** Fully configurable via a local `config.json` file.

---

## 🛠️ Prerequisites & Requirements

Make sure you have:
* [Node.js](https://nodejs.org/) (v16.x or higher) and `npm` installed.
* A valid **Discord Webhook URL**.
* A **Microsoft/Minecraft Account** email to authenticate the bot in-game.

---

## ⚙️ Configuration (`config.json`)

Before starting the bot, configure your credentials and target settings in `config.json`.
