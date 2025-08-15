const fs = require('fs/promises');
const path = require('path');

class ArticleManager {
    constructor(store, articlesPath, log) {
        this.store = store;
        this.articlesPath = articlesPath;
        this.log = log;
        this.articles = [];
        this.isInitialized = false;
    }

    async _initialize() {
        if (this.isInitialized) return;
        try {
            const articlesData = await fs.readFile(this.articlesPath, 'utf8');
            this.articles = JSON.parse(articlesData);
            this.isInitialized = true;
        } catch (error) {
            this.log(`[ArticleCommand] Критическая ошибка: не удалось загрузить или прочитать файл со статьями по пути ${this.articlesPath}. Ошибка: ${error.message}`);
            this.articles = [];
        }
    }

    _getTodayUTC() {
        return new Date().toISOString().slice(0, 10);
    }

    async getTodaysArticle(username) {
        await this._initialize();

        const today = this._getTodayUTC();
        const userData = await this.store.get(username.toLowerCase());

        if (userData && userData.date === today) {
            return {
                article: userData.article,
                isNew: false
            };
        }

        return this._assignNewArticle(username);
    }

    async _assignNewArticle(username) {
        if (this.articles.length === 0) {
            return {
                article: null,
                isNew: false
            };
        }

        const randomArticle = this.articles[Math.floor(Math.random() * this.articles.length)];
        const today = this._getTodayUTC();

        await this.store.set(username.toLowerCase(), {
            date: today,
            article: randomArticle
        });

        return {
            article: randomArticle,
            isNew: true
        };
    }
}

module.exports = ArticleManager;