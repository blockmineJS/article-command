const { PLUGIN_OWNER_ID, PERMISSION_NAME } = require('../constants');

module.exports = (Command, articleManager, settings) => {

    const format = (template, values) => {
        return Object.entries(values).reduce(
            (acc, [key, value]) => acc.replace(new RegExp(`{${key}}`, 'g'), value),
            template
        );
    };

    return class ArticleCommand extends Command {
        constructor() {
            super({
                name: "статья",
                description: "Назначает случайную статью на день.",
                permissions: PERMISSION_NAME,
                owner: PLUGIN_OWNER_ID,
                cooldown: 10,
                allowedChatTypes: ["clan", "chat"],
            });
        }

        async handler(bot, typeChat, user) {
            const result = await articleManager.getTodaysArticle(user.username);

            if (!result.article) {
                bot.api.sendMessage(typeChat, "&cСписок статей пуст. Обратитесь к администратору.", user.username);
                return;
            }
            
            const messageTemplate = result.isNew ? settings.firstTimeMessage : settings.repeatMessage;
            
            const message = format(messageTemplate, {
                user: user.username,
                articleNumber: result.article.number,
                articleTitle: result.article.title
            });

            bot.api.sendMessage(typeChat, message, user.username);
        }
    }
};