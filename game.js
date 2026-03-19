// DOM Elements
const screens = {
    lobby: document.getElementById('screen-lobby'),
    waiting: document.getElementById('screen-waiting'),
    game: document.getElementById('screen-game'),
    end: document.getElementById('screen-end')
};

const inputName = document.getElementById('input-name');
const inputRoomCode = document.getElementById('input-room-code');
const btnCreateRoom = document.getElementById('btn-create-room');
const btnJoinRoom = document.getElementById('btn-join-room');
const lobbyError = document.getElementById('lobby-error');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const btnSendChat = document.getElementById('btn-send-chat');

// Game Constants
const STARTING_MONEY = 1500;
const MAX_PLAYERS = 6;
const TOKENS = ['🔴', '🔵', '🟢', '🟡', '🟣', '🟠'];
const BOARD_SIZE = 40;

const BOARD_SQUARES = [
    { id: 0, name: "BAŞLANGIÇ", type: "start", color: "#e2e8f0" },
    { id: 1, name: "Kasımpaşa", type: "property", price: 60, rent: 20, color: "#8b5a2b", levels: [20, 100, 300, 450] },
    { id: 2, name: "Kamu Fonu", type: "chest", color: "#86efac" },
    { id: 3, name: "Dolapdere", type: "property", price: 60, rent: 20, color: "#8b5a2b", levels: [20, 100, 300, 450] },
    { id: 4, name: "Gelir Vergisi", type: "tax", amount: 200, color: "#e2e8f0" },
    { id: 5, name: "Haydarpaşa Garı", type: "transit", price: 200, rent: 50, color: "#1e293b", levels: [50, 100, 150, 200] },
    { id: 6, name: "Sultanahmet", type: "property", price: 100, rent: 30, color: "#60a5fa", levels: [30, 150, 450, 600] },
    { id: 7, name: "Şans Kartı", type: "chance", color: "#fca5a5" },
    { id: 8, name: "Karaköy", type: "property", price: 100, rent: 30, color: "#60a5fa", levels: [30, 150, 450, 600] },
    { id: 9, name: "Sirkeci", type: "property", price: 120, rent: 40, color: "#60a5fa", levels: [40, 200, 600, 800] },
    { id: 10, name: "Hapishane / Ziyaret", type: "jail", color: "#fb923c" },
    { id: 11, name: "Esenyurt", type: "property", price: 140, rent: 50, color: "#c026d3", levels: [50, 250, 750, 1000] },
    { id: 12, name: "Elektrik Şirketi", type: "property", price: 150, rent: 40, color: "#eab308", levels: [40, 100, 200, 400] },
    { id: 13, name: "Şirinevler", type: "property", price: 140, rent: 50, color: "#c026d3", levels: [50, 250, 750, 1000] },
    { id: 14, name: "Halkalı", type: "property", price: 160, rent: 60, color: "#c026d3", levels: [60, 300, 900, 1200] },
    { id: 15, name: "MR.DIY Depo", type: "transit", price: 200, rent: 50, color: "#1e293b", levels: [50, 100, 150, 200] },
    { id: 16, name: "Beylikdüzü", type: "property", price: 180, rent: 70, color: "#f97316", levels: [70, 350, 1000, 1400] },
    { id: 17, name: "Kamu Fonu", type: "chest", color: "#86efac" },
    { id: 18, name: "Avcılar", type: "property", price: 180, rent: 70, color: "#f97316", levels: [70, 350, 1000, 1400] },
    { id: 19, name: "Küçükçekmece", type: "property", price: 200, rent: 80, color: "#f97316", levels: [80, 400, 1100, 1500] },
    { id: 20, name: "Ücretsiz Otopark", type: "parking", color: "#e2e8f0" },
    { id: 21, name: "Kars", type: "property", price: 220, rent: 90, color: "#ef4444", levels: [90, 450, 1200, 1800] },
    { id: 22, name: "Şans Kartı", type: "chance", color: "#fca5a5" },
    { id: 23, name: "Sivas", type: "property", price: 220, rent: 90, color: "#ef4444", levels: [90, 450, 1200, 1800] },
    { id: 24, name: "Erzurum", type: "property", price: 240, rent: 100, color: "#ef4444", levels: [100, 500, 1400, 2000] },
    { id: 25, name: "Kadıköy İskelesi", type: "transit", price: 200, rent: 50, color: "#1e293b", levels: [50, 100, 150, 200] },
    { id: 26, name: "Bostancı", type: "property", price: 260, rent: 110, color: "#eab308", levels: [110, 550, 1500, 2200] },
    { id: 27, name: "Sular İdaresi", type: "property", price: 150, rent: 40, color: "#eab308", levels: [40, 100, 200, 400] },
    { id: 28, name: "Üsküdar", type: "property", price: 260, rent: 110, color: "#eab308", levels: [110, 550, 1500, 2200] },
    { id: 29, name: "Kadıköy", type: "property", price: 280, rent: 120, color: "#eab308", levels: [120, 600, 1600, 2400] },
    { id: 30, name: "Hapise Git", type: "gotojail", color: "#fb923c" },
    { id: 31, name: "Nişantaşı", type: "property", price: 300, rent: 130, color: "#22c55e", levels: [130, 650, 1800, 2600] },
    { id: 32, name: "Teşvikiye", type: "property", price: 300, rent: 130, color: "#22c55e", levels: [130, 650, 1800, 2600] },
    { id: 33, name: "Kamu Fonu", type: "chest", color: "#86efac" },
    { id: 34, name: "Bebek", type: "property", price: 320, rent: 150, color: "#22c55e", levels: [150, 750, 2000, 3000] },
    { id: 35, name: "MR.DIY Merkez Ofis", type: "transit", price: 200, rent: 50, color: "#1e293b", levels: [50, 100, 150, 200] },
    { id: 36, name: "Şans Kartı", type: "chance", color: "#fca5a5" },
    { id: 37, name: "Beşiktaş", type: "property", price: 350, rent: 175, color: "#3b82f6", levels: [175, 850, 2400, 3500] },
    { id: 38, name: "Lüks Vergisi", type: "tax", amount: 100, color: "#e2e8f0" },
    { id: 39, name: "Maslak", type: "property", price: 400, rent: 200, color: "#3b82f6", levels: [200, 1000, 3000, 4000] }
];

const PENALTY_CARDS = [
    { text: "Trafik cezası yedin. 50₺ öde.", amount: -50 },
    { text: "Vergi borcu. 100₺ öde.", amount: -100 },
    { text: "Hız cezası yedin. 30₺ öde.", amount: -30 },
    { text: "Evine hırsız girdi. 150₺ kaybettin.", amount: -150 }
];

const REWARD_CARDS = [
    { text: "Miras kazandın. 200₺ aldın.", amount: 200 },
    { text: "Prim aldın. 100₺ kazandın.", amount: 100 },
    { text: "Güzellik yarışmasında 2. oldun. 50₺ ödül.", amount: 50 },
    { text: "Banka hatası. 150₺ hesabına yattı.", amount: 150 }
];

// State
let peer = null;
let isHost = false;
let myId = null;
let myName = '';
let connections = {}; // For host: peers

// Game State Engine
let gameState = {
    status: 'waiting', // waiting, playing, finished
    players: [],
    turnIndex: 0,
    properties: {}, // { squareId: { ownerId, level } }
};

// Initialization
function showScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function generateId() {
    return Math.random().toString(36).substring(2, 6).toUpperCase();
}

function initPeer(id, callback) {
    peer = new Peer(id);
    peer.on('open', (id) => {
        myId = id;
        callback(id);
    });
    peer.on('error', (err) => {
        console.error(err);
        lobbyError.innerText = "Bağlantı hatası: " + err.type;
    });
}

// ------ HOST LOGIC ------ //
btnCreateRoom.addEventListener('click', () => {
    myName = inputName.value.trim() || 'Host';
    const roomId = 'WEBPOLY' + generateId();
    isHost = true;
    
    initPeer(roomId, (id) => {
        setupHostEvents();
        addPlayerToGame(id, myName);
        showScreen('waiting');
        document.getElementById('display-room-code').innerText = id;
        document.getElementById('btn-start-game').classList.remove('hidden');
        updateWaitingRoomUI();
    });
});

function setupHostEvents() {
    peer.on('connection', (conn) => {
        conn.on('open', () => {
            connections[conn.peer] = conn;
            
            conn.on('data', (data) => {
                handleClientMessage(conn.peer, data);
            });
            
            conn.on('close', () => {
                removePlayer(conn.peer);
            });
        });
    });
}

function addPlayerToGame(id, name) {
    if (gameState.players.length >= MAX_PLAYERS) return;
    gameState.players.push({
        id: id,
        name: name,
        token: TOKENS[gameState.players.length],
        money: STARTING_MONEY,
        position: 0,
        inJail: false,
        jailTurns: 0,
        isBankrupt: false
    });
    broadcastState();
}

function removePlayer(id) {
    delete connections[id];
    const player = gameState.players.find(p => p.id === id);
        if(player) {
        player.isBankrupt = true; // Effectively remove from game
        broadcastChat(`${player.name} oyundan ayrıldı.`, 'Sistem');
    }
    broadcastState();
}

function broadcastState() {
    if(gameState.status === 'playing') checkWinCondition();
    
    const stateToSend = { type: 'STATE_UPDATE', payload: gameState };
    
    // Process for local host immediately
    handleStateUpdate(stateToSend.payload);
    
    // Send to clients
    Object.values(connections).forEach(conn => {
        if(conn.open) conn.send(stateToSend);
    });
}

function broadcastChat(msg, sender = 'Sistem') {
    const actToSend = { type: 'CHAT_BROADCAST', msg, sender };
    
    // Play on host
    handleChat(msg, sender);
    
    // Send to clients
    Object.values(connections).forEach(conn => {
        if(conn.open) conn.send(actToSend);
    });
}

function broadcastAnimation(type, payload) {
    const actToSend = { type: 'ANIMATION', payload: { animationType: type, ...payload } };
    
    // Play on host
    handleAnimationUpdate(actToSend.payload);
    
    // Send to clients
    Object.values(connections).forEach(conn => {
        if(conn.open) conn.send(actToSend);
    });
}

function handleClientMessage(peerId, message) {
    if (message.type === 'JOIN') {
        if (gameState.status !== 'waiting') return;
        addPlayerToGame(peerId, message.name);
    }
    
    // Only allow actions if it's playing and it's their turn
    if (gameState.status === 'playing') {
        const currentPlayer = gameState.players[gameState.turnIndex];
        if (currentPlayer.id !== peerId) return;

        if (message.type === 'ROLL_DICE') {
            processDiceRoll();
        } else if (message.type === 'END_TURN') {
            nextTurn();
        } else if (message.type === 'BUY_PROPERTY') {
            processBuyProperty();
        } else if (message.type === 'PASS_PROPERTY') {
            // Nothing happens, enable end turn
            broadcastState();
        } else if (message.type === 'UPGRADE_PROPERTY') {
            processUpgradeProperty();
        } else if (message.type === 'CARD_OK') {
            player.pendingAction = null;
            broadcastState();
        }
    }
    
    if (message.type === 'CHAT_MESSAGE') {
        const sender = gameState.players.find(p => p.id === peerId)?.name || 'Oyuncu';
        broadcastChat(message.payload, sender);
    }
}

document.getElementById('btn-start-game').addEventListener('click', () => {
    if(gameState.players.length < 1) return; // Allow 1 for test
    gameState.status = 'playing';
    broadcastChat("Oyun Başladı!", 'Sistem');
    broadcastState();
});

// ------ CLIENT LOGIC ------ //
btnJoinRoom.addEventListener('click', () => {
    myName = inputName.value.trim() || 'Oyuncu';
    const roomCode = inputRoomCode.value.trim().toUpperCase();
    if(!roomCode) return;
    
    isHost = false;
    
    initPeer(null, (id) => {
        const conn = peer.connect(roomCode);
        conn.on('open', () => {
            connections['host'] = conn;
            conn.send({ type: 'JOIN', name: myName });
            showScreen('waiting');
            document.getElementById('display-room-code').innerText = roomCode;
        });
        
        conn.on('data', (data) => {
            if (data.type === 'STATE_UPDATE') {
                handleStateUpdate(data.payload);
            } else if (data.type === 'CHAT_BROADCAST') {
                handleChat(data.msg, data.sender);
            } else if (data.type === 'ANIMATION') {
                handleAnimationUpdate(data.payload);
            }
        });
        
        conn.on('error', (err) => {
            lobbyError.innerText = "Odaya bağlanılamadı.";
        });
    });
});

function sendAction(type, payload = null) {
    if (isHost) {
        handleClientMessage(myId, { type, payload });
    } else {
        if (connections['host'] && connections['host'].open) {
            connections['host'].send({ type, payload });
        }
    }
}

// ------ GAME MECHANICS (Host runs this) ------ //
function processDiceRoll() {
    const player = gameState.players[gameState.turnIndex];
    if (player.isBankrupt) { nextTurn(); return; }

    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2;
    
    const oldPos = player.position;
    
    broadcastChat(`${player.name} zar attı: ${total} 🎲`, 'Sistem');

    if (player.inJail) {
        if (dice1 === dice2) {
            player.inJail = false;
            player.jailTurns = 0;
            broadcastChat(`${player.name} çift atarak hapisten çıktı!`, 'Sistem');
        } else {
            player.jailTurns++;
            if (player.jailTurns >= 3) {
                player.money -= 50;
                player.inJail = false;
                player.jailTurns = 0;
                broadcastChat(`${player.name} 50₺ kefaletle hapisten çıktı.`, 'Sistem');
            } else {
                broadcastChat(`${player.name} hapiste kalmaya devam ediyor.`, 'Sistem');
                gameState.lastDice = total;
                player.requiresEndTurn = true;
                
                broadcastAnimation('DICE_AND_MOVE', { playerId: player.id, dice1, dice2, oldPos, newPos: oldPos, moves: 0 });
                setTimeout(() => broadcastState(), 2500);
                return;
            }
        }
    }

    player.position += total;
    if (player.position >= BOARD_SIZE) {
        player.position -= BOARD_SIZE;
        player.money += 200;
        broadcastChat(`${player.name} başlangıçtan geçti, 200₺ kazandı!`, 'Sistem');
        broadcastAnimation('TOAST', { msg: `🎊 ${player.name} başlangıçtan geçti, +200₺`, color: 'success' });
    }

    gameState.lastDice = total;
    player.requiresEndTurn = true; // Wait for player to end turn manually after resolving actions
    
    // Broadcast Animation
    broadcastAnimation('DICE_AND_MOVE', { playerId: player.id, dice1, dice2, oldPos, newPos: player.position, moves: total });
    
    // Wait for animation to finish before resolving square logic
    setTimeout(() => {
        resolveSquare(player);
    }, 2500 + total * 300);
}

function resolveSquare(player) {
    const square = BOARD_SQUARES[player.position];
    broadcastChat(`${player.name}, ${square.name} karesine geldi.`, 'Sistem');
    
    player.pendingAction = null;

    if (square.type === 'property' || square.type === 'transit') {
        const propData = gameState.properties[player.position];
        if (!propData) {
            // Unowned
            player.pendingAction = { type: 'buy', squareId: player.position };
        } else {
            if (propData.ownerId === player.id) {
                // Own property - Upgrade
                if(square.levels && propData.level < square.levels.length - 1) {
                    player.pendingAction = { type: 'upgrade', squareId: player.position };
                }
            } else {
                // Pay rent
                const owner = gameState.players.find(p => p.id === propData.ownerId);
                let rent = square.rent;
                if(square.levels && propData.level > 0) {
                    rent = square.levels[propData.level];
                }
                
                player.money -= rent;
                owner.money += rent;
                broadcastChat(`💰 ${player.name}, ${owner.name}'ye ${rent}₺ kira ödedi.`, 'Sistem');
                broadcastAnimation('TOAST', { msg: `💰 ${player.name}, ${owner.name}'ye ${rent}₺ kira ödedi.`, color: 'warning' });
            }
        }
    } else if (square.type === 'tax') {
        player.money -= square.amount;
        broadcastChat(`💸 ${player.name} ${square.amount}₺ vergi ödedi.`, 'Sistem');
        broadcastAnimation('TOAST', { msg: `💸 ${player.name} vergi dairesinde: -${square.amount}₺`, color: 'danger' });
    } else if (square.type === 'chance' || square.type === 'chest') {
        const cards = square.type === 'chance' ? PENALTY_CARDS : REWARD_CARDS;
        const card = cards[Math.floor(Math.random() * cards.length)];
        player.money += card.amount;
        player.pendingAction = { type: 'card', cardData: card, cardType: square.name };
        broadcastChat(`💌 ${player.name} kart çekti: ${card.text}`, 'Sistem');
        const cardColor = card.amount > 0 ? 'success' : 'danger';
        const cardSign = card.amount > 0 ? '+' : '';
        broadcastAnimation('TOAST', { msg: `💌 ${player.name} kart çekti: ${cardSign}${card.amount}₺`, color: cardColor });
    } else if (square.type === 'gotojail') {
        player.position = 10; // Jail index is 10 on new board
        player.inJail = true;
        broadcastChat(`🚔 ${player.name} hapse girdi!`, 'Sistem');
        broadcastAnimation('TOAST', { msg: `🚔 ${player.name} hapse girdi!`, color: 'danger' });
    }

    if (player.money < 0) {
        handleBankrupt(player);
    }
    
    broadcastState();
}

function processBuyProperty() {
    const player = gameState.players[gameState.turnIndex];
    const action = player.pendingAction;
    if (action && action.type === 'buy') {
        const square = BOARD_SQUARES[action.squareId];
        if (player.money >= square.price) {
            player.money -= square.price;
            gameState.properties[action.squareId] = { ownerId: player.id, level: 0 };
            broadcastChat(`🏠 ${player.name}, ${square.name}'yi satın aldı!`, 'Sistem');
        } else {
            broadcastChat(`❌ ${player.name}'nin parası yetmedi.`, 'Sistem');
        }
        player.pendingAction = null;
        broadcastState();
    }
}

function processUpgradeProperty() {
    const player = gameState.players[gameState.turnIndex];
    const action = player.pendingAction;
    if (action && action.type === 'upgrade') {
        const square = BOARD_SQUARES[action.squareId];
        const propState = gameState.properties[action.squareId];
        const upgradeCost = square.price / 2;
        
        if (player.money >= upgradeCost) {
            player.money -= upgradeCost;
            propState.level++;
            broadcastChat(`🏗️ ${player.name}, ${square.name}'yi seviye atlattı! (Sv ${propState.level})`, 'Sistem');
        }
        player.pendingAction = null;
        broadcastState();
    }
}

function handleBankrupt(player) {
    player.isBankrupt = true;
    broadcastChat(`💀 ${player.name} İFLAS ETTİ!`, 'Sistem');
    // Free properties
    for (let pos in gameState.properties) {
        if (gameState.properties[pos].ownerId === player.id) {
            delete gameState.properties[pos];
        }
    }
}

function nextTurn() {
    const player = gameState.players[gameState.turnIndex];
    player.requiresEndTurn = false;
    player.pendingAction = null;
    
    do {
        gameState.turnIndex = (gameState.turnIndex + 1) % gameState.players.length;
    } while (gameState.players[gameState.turnIndex].isBankrupt && !isGameOver());
    
    gameState.lastDice = null;
    broadcastState();
}

function isGameOver() {
    const activePlayers = gameState.players.filter(p => !p.isBankrupt);
    return activePlayers.length <= 1;
}

function checkWinCondition() {
    const activePlayers = gameState.players.filter(p => !p.isBankrupt);
    if (activePlayers.length === 1 && gameState.players.length > 1) {
        gameState.status = 'finished';
        gameState.winner = activePlayers[0].name;
    }
}


// ------ UI UPDATES ------ //
function handleStateUpdate(state) {
    gameState = state;
    
    if (gameState.status === 'waiting') {
        updateWaitingRoomUI();
    } else if (gameState.status === 'playing') {
        if (screens.waiting.classList.contains('active')) {
            showScreen('game');
            buildBoardUI();
        }
        updateGameUI();
    } else if (gameState.status === 'finished') {
        showScreen('end');
        document.getElementById('end-subtitle').innerText = `Kazanan: ${gameState.winner || 'Belirsiz'}`;
    }
}

function handleAnimationUpdate(payload) {
    if (payload.animationType === 'DICE_AND_MOVE') {
        playDiceAnimation(payload.dice1, payload.dice2, payload.oldPos, payload.newPos, payload.playerId, payload.moves);
    } else if (payload.animationType === 'TOAST') {
        const toastContainer = document.getElementById('toast-container');
        const el = document.createElement('div');
        el.className = `toast ${payload.color || ''}`;
        el.innerHTML = payload.msg;
        toastContainer.appendChild(el);
        setTimeout(() => { if (el.parentNode) el.remove(); }, 4000);
    }
}

let isAnimating = false;

function updateWaitingRoomUI() {
    document.getElementById('player-count').innerText = gameState.players.length;
    const list = document.getElementById('waiting-player-list');
    list.innerHTML = '';
    gameState.players.forEach(p => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="player-token-ui">${p.token}</span> ${p.name} ${p.id===myId?'(Sen)':''}`;
        list.appendChild(li);
    });
}

function buildBoardUI() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    
    // Create center logo
    const center = document.createElement('div');
    center.className = 'board-center';
    center.innerHTML = '<div class="board-logo">WEBPOLY</div>';
    boardEl.appendChild(center);

    // Map linear index (0-39) to grid positions (1-based row/col)
    // 11x11 Grid
    const getGridArea = (id) => {
        if (id >= 0 && id <= 10) return `11 / ${11 - id}`;
        if (id > 10 && id <= 20) return `${21 - id} / 1`;
        if (id > 20 && id <= 30) return `1 / ${id - 19}`;
        if (id > 30 && id <= 40) return `${id - 29} / 11`;
        return '1 / 1';
    };

    BOARD_SQUARES.forEach(sq => {
        const el = document.createElement('div');
        el.className = 'square';
        el.id = `square-${sq.id}`;
        el.style.gridArea = getGridArea(sq.id);
        
        let headerColor = sq.color || '#ccc';
        let bodyInner = `<div class="square-header" style="background:${headerColor}"></div>
                         <div class="square-name">${sq.name}</div>`;
        
        if (sq.price) {
            bodyInner += `<div class="square-price">${sq.price}₺</div>`;
        }
        
        bodyInner += `<div class="square-level" id="level-${sq.id}"></div>`;
        bodyInner += `<div class="square-owner" id="owner-${sq.id}"></div>`;
        bodyInner += `<div class="tokens-area" id="tokens-${sq.id}"></div>`;

        el.innerHTML = bodyInner;
        boardEl.appendChild(el);
    });
}

function updateGameUI() {
    if (isAnimating) return; // Prevent overwriting DOM during animation
    
    const myPlayerInfo = gameState.players.find(p => p.id === myId);
    const currentPlayer = gameState.players[gameState.turnIndex];
    const isMyTurn = (currentPlayer && currentPlayer.id === myId);

    // Update Sidebar
    const sidebar = document.getElementById('players-sidebar');
    sidebar.innerHTML = '';
    gameState.players.forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = `player-card ${idx === gameState.turnIndex ? 'active' : ''} ${p.isBankrupt ? 'bankrupt' : ''}`;
        card.innerHTML = `
            <div class="player-token-ui">${p.token}</div>
            <div class="player-info">
                <h4>${p.name}</h4>
                <div class="player-money">${Math.floor(p.money)}₺</div>
            </div>
        `;
        if (p.isBankrupt) card.style.opacity = '0.5';
        sidebar.appendChild(card);
    });

    // Update Board Tokens & Ownership
    document.querySelectorAll('.tokens-area').forEach(el => el.innerHTML = '');
    gameState.players.forEach(p => {
        if (p.isBankrupt) return;
        const targetSquare = document.getElementById(`tokens-${p.position}`);
        if(targetSquare) {
            const tokenEl = document.createElement('div');
            tokenEl.className = 'token';
            tokenEl.id = `token-node-${p.id}`; // Add id for animation
            tokenEl.innerText = p.token;
            targetSquare.appendChild(tokenEl);
        }
    });

    BOARD_SQUARES.forEach(sq => {
        const ownerDiv = document.getElementById(`owner-${sq.id}`);
        const levelDiv = document.getElementById(`level-${sq.id}`);
        if(ownerDiv && levelDiv) {
            const propState = gameState.properties[sq.id];
            if (propState) {
                const owner = gameState.players.find(p => p.id === propState.ownerId);
                ownerDiv.style.backgroundColor = owner ? 'blue' : 'transparent'; // Use blue to indicate bought instead of owner token to save space
                
                let stars = '';
                for(let i=0; i<propState.level; i++) stars += '<span class="level-star">★</span>';
                levelDiv.innerHTML = stars;
            } else {
                ownerDiv.style.backgroundColor = 'transparent';
                levelDiv.innerHTML = '';
            }
        }
    });

    // Update Action Panel
    const turnInd = document.getElementById('turn-indicator');
    turnInd.innerText = isMyTurn ? `SENİN SIRAN!` : `Sıra: ${currentPlayer.name}`;
    turnInd.style.color = isMyTurn ? 'var(--primary)' : 'white';

    const btnRoll = document.getElementById('btn-roll-dice');
    const btnEnd = document.getElementById('btn-end-turn');
    
    // Reset buttons
    btnRoll.classList.add('hidden');
    btnEnd.classList.add('hidden');
    
    const diceDisplay = document.getElementById('dice-result');
    if (gameState.lastDice) {
        diceDisplay.classList.remove('hidden');
        document.getElementById('dice-value').innerText = gameState.lastDice;
    } else {
        diceDisplay.classList.add('hidden');
    }

    if (isMyTurn && !currentPlayer.requiresEndTurn) {
        btnRoll.classList.remove('hidden');
        btnRoll.disabled = false;
    } else if (isMyTurn && currentPlayer.requiresEndTurn) {
        // If there's no pending action blocking them
        if (!currentPlayer.pendingAction) {
            btnEnd.classList.remove('hidden');
            btnEnd.disabled = false;
        }
    }

    // Action Prompts
    const actionPrompt = document.getElementById('action-prompt');
    const cardOverlay = document.getElementById('card-overlay');
    
    actionPrompt.classList.add('hidden');
    cardOverlay.classList.add('hidden');

    if (isMyTurn && currentPlayer.pendingAction) {
        const action = currentPlayer.pendingAction;
        if (action.type === 'buy') {
            actionPrompt.classList.remove('hidden');
            const sq = BOARD_SQUARES[action.squareId];
            document.getElementById('prompt-title').innerText = sq.name;
            document.getElementById('prompt-desc').innerText = `Satın Alma Bedeli: ${sq.price}₺`;
            
            document.getElementById('btn-buy').classList.remove('hidden');
            document.getElementById('btn-upgrade').classList.add('hidden');
            document.getElementById('btn-buy').disabled = currentPlayer.money < sq.price;
            
        } else if (action.type === 'upgrade') {
            actionPrompt.classList.remove('hidden');
            const sq = BOARD_SQUARES[action.squareId];
            const upgradeCost = sq.price / 2;
            document.getElementById('prompt-title').innerText = sq.name + " (Geliştirme)";
            document.getElementById('prompt-desc').innerText = `Geliştirme Bedeli: ${upgradeCost}₺`;
            
            document.getElementById('btn-upgrade').classList.remove('hidden');
            document.getElementById('btn-buy').classList.add('hidden');
            document.getElementById('btn-upgrade').disabled = currentPlayer.money < upgradeCost;
            
        } else if (action.type === 'card') {
            cardOverlay.classList.remove('hidden');
            document.getElementById('card-type').innerText = action.cardType;
            document.getElementById('card-text').innerText = action.cardData.text;
            
            const amountEl = document.getElementById('card-amount');
            if(action.cardData.amount > 0) {
                amountEl.innerText = `+${action.cardData.amount}₺`;
                amountEl.className = 'card-amount pos';
            } else {
                amountEl.innerText = `${action.cardData.amount}₺`;
                amountEl.className = 'card-amount neg';
            }
        }
    }
}

// UI Event Listeners for Game Actions
document.getElementById('btn-roll-dice').addEventListener('click', () => sendAction('ROLL_DICE'));
document.getElementById('btn-end-turn').addEventListener('click', () => sendAction('END_TURN'));
document.getElementById('btn-buy').addEventListener('click', () => sendAction('BUY_PROPERTY'));
document.getElementById('btn-pass').addEventListener('click', () => sendAction('PASS_PROPERTY'));
document.getElementById('btn-upgrade').addEventListener('click', () => sendAction('UPGRADE_PROPERTY'));
document.getElementById('btn-card-ok').addEventListener('click', () => sendAction('CARD_OK'));
document.getElementById('btn-leave').addEventListener('click', () => location.reload());

document.getElementById('btn-send-chat').addEventListener('click', () => {
    const val = chatInput.value.trim();
    if (val) {
        sendAction('CHAT_MESSAGE', val);
        chatInput.value = '';
    }
});
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const val = chatInput.value.trim();
        if (val) {
            sendAction('CHAT_MESSAGE', val);
            chatInput.value = '';
        }
    }
});

function handleChat(msg, sender) {
    const el = document.createElement('div');
    el.className = 'chat-msg';
    if (sender === 'Sistem') {
        el.innerHTML = `<span style="color:#a8b2d1;">[Sistem]: ${msg}</span>`;
    } else {
        el.innerHTML = `<b>${sender}:</b> ${msg}`;
    }
    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ------ ANIMATION LOGIC ------ //
function playDiceAnimation(dice1, dice2, oldPos, newPos, playerId, moves) {
    isAnimating = true;
    const overlay = document.getElementById('dice-overlay');
    const d1 = document.getElementById('die1');
    const d2 = document.getElementById('die2');
    
    overlay.classList.remove('hidden');
    d1.classList.add('rolling');
    d2.classList.add('rolling');
    
    // Simulate scramble
    let scrambleInterval = setInterval(() => {
        d1.innerText = "⚀⚁⚂⚃⚄⚅"[Math.floor(Math.random()*6)];
        d2.innerText = "⚀⚁⚂⚃⚄⚅"[Math.floor(Math.random()*6)];
    }, 100);

    setTimeout(() => {
        clearInterval(scrambleInterval);
        d1.classList.remove('rolling');
        d2.classList.remove('rolling');
        d1.innerText = ['⚀','⚁','⚂','⚃','⚄','⚅'][dice1 - 1];
        d2.innerText = ['⚀','⚁','⚂','⚃','⚄','⚅'][dice2 - 1];
        
        // Wait 1.5s to view dice, then hide and move token
        setTimeout(() => {
            overlay.classList.add('hidden');
            if (moves > 0) animateTokenMove(playerId, oldPos, newPos, moves);
            else {
                isAnimating = false;
                updateGameUI();
            }
        }, 1500);
        
    }, 1000);
}

function animateTokenMove(playerId, start, end, moves) {
    let current = start;
    let stepCount = moves;
    
    let stepInterval = setInterval(() => {
        current = (current + 1) % BOARD_SIZE;
        
        let tokenEl = document.getElementById(`token-node-${playerId}`);
        if(tokenEl) {
            tokenEl.classList.add('jumping');
            setTimeout(() => tokenEl.classList.remove('jumping'), 250);
            
            const targetSquare = document.getElementById(`tokens-${current}`);
            if (targetSquare) targetSquare.appendChild(tokenEl);
        }
        
        stepCount--;
        if (stepCount <= 0) {
            clearInterval(stepInterval);
            isAnimating = false;
            updateGameUI(); // Re-render correct state now that animation is done
        }
    }, 300);
}
