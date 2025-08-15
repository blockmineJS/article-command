const path = require('path');
const { PLUGIN_OWNER_ID, COMMAND_NAME } = require('./constants');
const ArticleManager = require('./lib/ArticleManager.js');
const createArticleCommand = require('./commands/ArticleCommand.js');

async function onLoad(bot, { settings, store }) {
    const log = bot.sendLog;
    const Command = bot.api.Command;
    
    const articlesPath = path.join(__dirname, 'config', 'articles.json');
    const articleManager = new ArticleManager(store, articlesPath, log);

    const ArticleCommand = createArticleCommand(Command, articleManager, settings);

    try {
        await bot.api.registerCommand(new ArticleCommand());
        log(`[${PLUGIN_OWNER_ID}] Команда '${COMMAND_NAME}' успешно зарегистрирована.`);
    } catch (error) {
        log(`[${PLUGIN_OWNER_ID}] Ошибка при загрузке: ${error.message}`);
    }
}

async function onUnload({ botId, prisma }) {
    try {
        await prisma.command.deleteMany({
            where: { botId, owner: PLUGIN_OWNER_ID, name: COMMAND_NAME }
        });
        console.log(`[${PLUGIN_OWNER_ID}] Команда '${COMMAND_NAME}' для бота ID ${botId} успешно удалена.`);
    } catch (error) {
        console.error(`[${PLUGIN_OWNER_ID}] Ошибка при очистке ресурсов:`, error);
    }
}

module.exports = {
    onLoad,
    onUnload,
};