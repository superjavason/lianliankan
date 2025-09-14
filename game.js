// 复古连连看游戏逻辑

class RetroMatchingGame {
    constructor() {
        this.gameBoard = document.getElementById('game-board');
        this.scoreElement = document.getElementById('score');
        this.timerElement = document.getElementById('timer');
        this.remainingElement = document.getElementById('remaining');
        this.gameStatus = document.getElementById('game-status');
        this.statusTitle = document.getElementById('status-title');
        this.statusMessage = document.getElementById('status-message');
        
        this.iconCategory = 'animals';
        this.cards = [];
        this.selectedCards = [];
        this.matchedPairs = 0;
        this.score = 0;
        this.startTime = null;
        this.gameTime = 0;
        this.timerInterval = null;
        this.isGameActive = false;
        this.isPaused = false;
        
        // 不同类别的图标数据
        this.iconCategories = {
            animals: ['bird', 'cat', 'dog', 'fish', 'rabbit', 'squirrel', 'bug', 'bug', 'heart', 'star', 'flower', 'tree-pine', 'leaf', 'sun', 'moon', 'cloud', 'droplet', 'flame'],
            food: ['apple', 'banana', 'cherry', 'grape', 'pizza', 'coffee', 'wine', 'milk', 'egg', 'carrot', 'wheat', 'cookie', 'cake', 'ice-cream-cone', 'candy', 'soup', 'utensils', 'glass-water'],
            gaming: ['gamepad-2', 'joystick', 'target', 'trophy', 'medal', 'crown', 'gem', 'star', 'heart', 'diamond', 'club', 'diamond', 'dice-1', 'dice-2', 'dice-3', 'dice-4', 'dice-5', 'dice-6'],
            nature: ['tree-pine', 'tree-palm', 'flower', 'flower-2', 'leaf', 'mountain', 'sun', 'moon', 'cloud', 'snowflake', 'droplet', 'flame', 'flower', 'leaf', 'bug', 'bug', 'bug', 'shell'],
            transportation: ['car', 'truck', 'bus', 'train', 'plane', 'ship', 'bike', 'bike', 'plane', 'rocket', 'sailboat', 'car', 'ambulance', 'truck', 'car', 'tractor', 'ship', 'fuel'],
            emoji: ['smile', 'laugh', 'heart', 'thumbs-up', 'hand', 'hand', 'activity', 'zap', 'star', 'sun', 'moon', 'cloud', 'rainbow', 'gift', 'party-popper', 'music', 'headphones', 'camera'],
            sports: ['triangle', 'gem', 'circle', 'disc', 'circle', 'circle', 'square', 'activity', 'bike', 'user', 'user', 'dumbbell', 'target', 'trophy', 'medal', 'timer', 'timer', 'flag'],
            tools: ['hammer', 'wrench', 'diamond', 'triangle', 'drill', 'scissors', 'ruler', 'compass', 'square', 'star', 'paintbrush', 'palette', 'pen', 'pencil', 'eraser', 'calculator', 'search', 'flashlight']
        };
        
        this.initGame();
        this.bindEvents();
    }
    
    initGame() {
        this.generateCards();
        this.renderBoard();
        this.resetStats();
    }
    
    generateCards() {
        const icons = this.iconCategories[this.iconCategory];
        const selectedIcons = icons.slice(0, 18); // 选择18种图标，每种2张，共36张卡片
        
        // 创建卡片对
        this.cards = [];
        selectedIcons.forEach(icon => {
            this.cards.push({ icon, id: `${icon}_1`, matched: false });
            this.cards.push({ icon, id: `${icon}_2`, matched: false });
        });
        
        // 洗牌
        this.shuffleArray(this.cards);
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    renderBoard() {
        console.log('Rendering game board...');
        this.gameBoard.innerHTML = '';
        
        this.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'game-card';
            cardElement.dataset.index = index;
            cardElement.dataset.icon = card.icon;
            
            const iconElement = document.createElement('i');
            iconElement.className = 'card-icon';
            iconElement.setAttribute('data-lucide', card.icon);
            
            cardElement.appendChild(iconElement);
            this.gameBoard.appendChild(cardElement);
            
            cardElement.addEventListener('click', () => this.handleCardClick(index));
        });
        
        // 初始化 Lucide 图标
        console.log('Initializing Lucide icons...');
        if (typeof lucide !== 'undefined' && lucide.createIcons) {
            try {
                lucide.createIcons();
                console.log('Lucide icons created successfully');
            } catch (error) {
                console.error('Error creating Lucide icons:', error);
            }
        } else {
            console.error('Lucide.createIcons not available');
        }
    }
    
    handleCardClick(index) {
        console.log(`Card clicked: ${index}, isGameActive: ${this.isGameActive}, isPaused: ${this.isPaused}`);
        
        // 第一次点击时启动游戏
        if (!this.isGameActive && !this.isPaused) {
            this.isGameActive = true;
        }
        
        if (this.isPaused) return;
        
        const card = this.cards[index];
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        
        // 检查卡片是否已经被选中或已匹配
        if (card.matched || this.selectedCards.includes(index) || cardElement.classList.contains('matched')) {
            return;
        }
        
        // 如果已经选择了2张卡片，先清除选择
        if (this.selectedCards.length >= 2) {
            this.clearSelection();
        }
        
        // 选中当前卡片
        this.selectedCards.push(index);
        cardElement.classList.add('selected');
        
        // 检查匹配
        if (this.selectedCards.length === 2) {
            setTimeout(() => this.checkMatch(), 500);
        }
        
        // 开始游戏计时
        if (!this.startTime) {
            this.startTimer();
        }
    }
    
    checkMatch() {
        const [firstIndex, secondIndex] = this.selectedCards;
        const firstCard = this.cards[firstIndex];
        const secondCard = this.cards[secondIndex];
        const firstElement = document.querySelector(`[data-index="${firstIndex}"]`);
        const secondElement = document.querySelector(`[data-index="${secondIndex}"]`);
        
        if (firstCard.icon === secondCard.icon) {
            // 匹配成功
            firstCard.matched = true;
            secondCard.matched = true;
            
            firstElement.classList.remove('selected');
            secondElement.classList.remove('selected');
            firstElement.classList.add('matched');
            secondElement.classList.add('matched');
            
            // 延迟隐藏匹配的卡片
            setTimeout(() => {
                firstElement.classList.add('hidden');
                secondElement.classList.add('hidden');
            }, 500);
            
            this.matchedPairs++;
            this.score += 100;
            this.updateStats();
            
            // 检查游戏是否结束
            if (this.matchedPairs === 18) {
                this.endGame(true);
            }
        } else {
            // 匹配失败
            setTimeout(() => {
                firstElement.classList.remove('selected');
                secondElement.classList.remove('selected');
            }, 1000);
        }
        
        this.selectedCards = [];
    }
    
    clearSelection() {
        this.selectedCards.forEach(index => {
            const cardElement = document.querySelector(`[data-index="${index}"]`);
            cardElement.classList.remove('selected');
        });
        this.selectedCards = [];
    }
    
    startTimer() {
        this.startTime = Date.now();
        this.isGameActive = true;
        
        this.timerInterval = setInterval(() => {
            if (!this.isPaused) {
                this.gameTime = Math.floor((Date.now() - this.startTime) / 1000);
                this.updateTimer();
            }
        }, 1000);
    }
    
    updateTimer() {
        const minutes = Math.floor(this.gameTime / 60);
        const seconds = this.gameTime % 60;
        this.timerElement.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    updateStats() {
        this.scoreElement.textContent = this.score;
        this.remainingElement.textContent = 36 - (this.matchedPairs * 2);
    }
    
    resetStats() {
        this.matchedPairs = 0;
        this.score = 0;
        this.gameTime = 0;
        this.startTime = null;
        this.isGameActive = false;
        this.isPaused = false;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.scoreElement.textContent = '0';
        this.timerElement.textContent = '00:00';
        this.remainingElement.textContent = '36';
        this.selectedCards = [];
    }
    
    pauseGame() {
        this.isPaused = !this.isPaused;
        const pauseButton = document.getElementById('pause');
        pauseButton.textContent = this.isPaused ? '继续' : '暂停';
        
        if (this.isPaused) {
            // 隐藏卡片内容防止作弊
            document.querySelectorAll('.game-card:not(.matched)').forEach(card => {
                card.style.opacity = '0.3';
                card.style.pointerEvents = 'none';
            });
        } else {
            // 恢复卡片显示
            document.querySelectorAll('.game-card').forEach(card => {
                card.style.opacity = '1';
                card.style.pointerEvents = 'auto';
            });
        }
    }
    
    showHint() {
        if (!this.isGameActive || this.isPaused) return;
        
        const unmatchedCards = this.cards
            .map((card, index) => ({ ...card, index }))
            .filter(card => !card.matched);
        
        // 寻找可以匹配的卡片对
        for (let i = 0; i < unmatchedCards.length; i++) {
            for (let j = i + 1; j < unmatchedCards.length; j++) {
                if (unmatchedCards[i].icon === unmatchedCards[j].icon) {
                    const firstElement = document.querySelector(`[data-index="${unmatchedCards[i].index}"]`);
                    const secondElement = document.querySelector(`[data-index="${unmatchedCards[j].index}"]`);
                    
                    // 高亮提示卡片
                    firstElement.style.border = '3px solid #ff6b6b';
                    secondElement.style.border = '3px solid #ff6b6b';
                    
                    setTimeout(() => {
                        firstElement.style.border = '2px solid #d4af37';
                        secondElement.style.border = '2px solid #d4af37';
                    }, 2000);
                    
                    this.score -= 20; // 使用提示扣分
                    this.updateStats();
                    return;
                }
            }
        }
    }
    
    changeIconCategory(category) {
        this.iconCategory = category;
        this.resetStats();
        this.hideGameStatus();
        this.generateCards();
        this.renderBoard();
    }
    
    newGame() {
        this.resetStats();
        this.hideGameStatus();
        this.generateCards();
        this.renderBoard();
    }
    
    endGame(isWin) {
        this.isGameActive = false;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        if (isWin) {
            this.statusTitle.textContent = '🎉 恭喜胜利！';
            const timeBonus = Math.max(0, 300 - this.gameTime) * 10;
            this.score += timeBonus;
            this.updateStats();
            this.statusMessage.textContent = 
                `用时: ${this.timerElement.textContent}\\n最终得分: ${this.score}\\n${timeBonus > 0 ? `时间奖励: ${timeBonus}` : ''}`;
        } else {
            this.statusTitle.textContent = '⏰ 游戏结束';
            this.statusMessage.textContent = '继续加油！';
        }
        
        this.showGameStatus();
    }
    
    showGameStatus() {
        this.gameStatus.classList.remove('hidden');
    }
    
    hideGameStatus() {
        this.gameStatus.classList.add('hidden');
    }
    
    bindEvents() {
        // 图标分类切换
        document.getElementById('icon-category').addEventListener('change', (e) => {
            this.changeIconCategory(e.target.value);
        });
        
        // 控制按钮
        document.getElementById('new-game').addEventListener('click', () => {
            this.newGame();
        });
        
        document.getElementById('hint').addEventListener('click', () => {
            this.showHint();
        });
        
        document.getElementById('pause').addEventListener('click', () => {
            this.pauseGame();
        });
        
        document.getElementById('restart').addEventListener('click', () => {
            this.newGame();
        });
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case ' ': // 空格键暂停
                    e.preventDefault();
                    this.pauseGame();
                    break;
                case 'h': // H键提示
                    this.showHint();
                    break;
                case 'n': // N键新游戏
                    this.newGame();
                    break;
            }
        });
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, checking for Lucide...');
    
    // 等待 Lucide 图标库加载完成
    if (typeof lucide !== 'undefined') {
        console.log('Lucide is available, initializing game...');
        window.game = new RetroMatchingGame();
    } else {
        console.log('Lucide not found, waiting...');
        // 如果 Lucide 没有立即可用，稍等片刻再初始化
        setTimeout(() => {
            console.log('Retrying game initialization...');
            if (typeof lucide !== 'undefined') {
                console.log('Lucide is now available, initializing game...');
                window.game = new RetroMatchingGame();
            } else {
                console.error('Lucide still not available after timeout');
            }
        }, 1000);
    }
});

// 防止页面被意外刷新时丢失游戏进度
window.addEventListener('beforeunload', (e) => {
    const game = window.game;
    if (game && game.isGameActive && game.matchedPairs > 0) {
        e.preventDefault();
        e.returnValue = '游戏正在进行中，确定要离开吗？';
        return '游戏正在进行中，确定要离开吗？';
    }
});
