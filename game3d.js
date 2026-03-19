// game3d.js — Game Logic for Webpoly 3D
// Adapted from game.js — 3D rendering routed through board3d.js
import {
    initScene,
    BOARD_SQUARES,
    PLAYER_COLORS,
    createOrUpdateTokens,
    animateToken,
    highlightSquare,
    updateOwnerStripes
} from './board3d.js';

// ============================================================
//  INIT 3D SCENE
// ============================================================
initScene();

// ============================================================
//  DOM ELEMENTS
// ============================================================
const screens = {
    lobby:   document.getElementById('screen-lobby'),
    waiting: document.getElementById('screen-waiting'),
    game:    document.getElementById('screen-game'),
    end:     document.getElementById('screen-end')
};

const inputName     = document.getElementById('input-name');
const inputRoomCode = document.getElementById('input-room-code');
const btnCreateRoom = document.getElementById('btn-create-room');
const btnJoinRoom   = document.getElementById('btn-join-room');
const lobbyError    = document.getElementById('lobby-error');
const chatMessages  = document.getElementById('chat-messages');
const chatInput     = document.getElementById('chat-input');

// ============================================================
//  GAME CONSTANTS
// ============================================================
const STARTING_MONEY = 1500;
const MAX_PLAYERS    = 6;
const TOKENS         = ['🔴','🔵','🟢','🟡','🟣','🟠'];
const BOARD_SIZE     = 40;

const PENALTY_CARDS = [
    { text: "Trafik cezası yedin. 50₺ öde.",        amount: -50 },
    { text: "Vergi borcu. 100₺ öde.",                amount: -100 },
    { text: "Hız cezası yedin. 30₺ öde.",            amount: -30 },
    { text: "Evine hırsız girdi. 150₺ kaybettin.",   amount: -150 }
];
const REWARD_CARDS = [
    { text: "Miras kazandın. 200₺ aldın.",            amount: 200 },
    { text: "Prim aldın. 100₺ kazandın.",             amount: 100 },
    { text: "Güzellik yarışmasında 2. oldun. 50₺.",   amount: 50 },
    { text: "Banka hatası. 150₺ hesabına yattı.",     amount: 150 }
];

// ============================================================
//  STATE
// ============================================================
let peer = null, isHost = false, myId = null, myName = '';
let connections = {};

let gameState = {
    status: 'waiting',
    players: [],
    turnIndex: 0,
    properties: {}
};

// ============================================================
//  SCREEN HELPERS
// ============================================================
function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
        el.classList.remove('active');
        if (el.classList.contains('game-overlay') || el.classList.contains('screen-overlay')) {
            // handled below
        }
    });

    // Reset
    screens.lobby.classList.remove('active');
    screens.waiting.classList.remove('active');
    screens.game.classList.remove('active');
    screens.end.classList.remove('active');

    if (name === 'game') {
        screens.game.classList.add('active');
    } else {
        screens[name].classList.add('active');
    }
}

function generateId() { return Math.random().toString(36).substring(2,6).toUpperCase(); }

// ============================================================
//  PEER
// ============================================================
function initPeer(id, cb) {
    peer = new Peer(id);
    peer.on('open', pid => { myId = pid; cb(pid); });
    peer.on('error', err => { lobbyError.innerText = "Bağlantı hatası: " + err.type; });
}

// ============================================================
//  HOST LOGIC
// ============================================================
btnCreateRoom.addEventListener('click', () => {
    myName = inputName.value.trim() || 'Host';
    const roomId = 'WPLY3D' + generateId();
    isHost = true;
    initPeer(roomId, id => {
        setupHostEvents();
        addPlayerToGame(id, myName);
        showScreen('waiting');
        document.getElementById('display-room-code').innerText = id;
        document.getElementById('btn-start-game').classList.remove('hidden');
        updateWaitingRoomUI();
    });
});

function setupHostEvents() {
    peer.on('connection', conn => {
        conn.on('open', () => {
            connections[conn.peer] = conn;
            conn.on('data', data => handleClientMessage(conn.peer, data));
            conn.on('close', () => removePlayer(conn.peer));
        });
    });
}

function addPlayerToGame(id, name) {
    if (gameState.players.length >= MAX_PLAYERS) return;
    gameState.players.push({
        id, name,
        token: TOKENS[gameState.players.length],
        money: STARTING_MONEY,
        position: 0,
        inJail: false, jailTurns: 0,
        isBankrupt: false
    });
    broadcastState();
}

function removePlayer(id) {
    delete connections[id];
    const p = gameState.players.find(p => p.id === id);
    if (p) { p.isBankrupt = true; broadcastChat(`${p.name} oyundan ayrıldı.`, 'Sistem'); }
    broadcastState();
}

function broadcastState() {
    if (gameState.status === 'playing') checkWinCondition();
    handleStateUpdate(gameState);
    const msg = { type: 'STATE_UPDATE', payload: gameState };
    Object.values(connections).forEach(c => { if (c.open) c.send(msg); });
}

function broadcastChat(msg, sender = 'Sistem') {
    handleChat(msg, sender);
    const m = { type: 'CHAT_BROADCAST', msg, sender };
    Object.values(connections).forEach(c => { if (c.open) c.send(m); });
}

function broadcastAnimation(type, payload) {
    const m = { type: 'ANIMATION', payload: { animationType: type, ...payload } };
    handleAnimationUpdate(m.payload);
    Object.values(connections).forEach(c => { if (c.open) c.send(m); });
}

function handleClientMessage(peerId, message) {
    if (message.type === 'JOIN') {
        if (gameState.status !== 'waiting') return;
        addPlayerToGame(peerId, message.name);
    }

    if (gameState.status === 'playing') {
        const cur = gameState.players[gameState.turnIndex];
        if (cur.id !== peerId) return;

        if      (message.type === 'ROLL_DICE')       processDiceRoll();
        else if (message.type === 'END_TURN')         nextTurn();
        else if (message.type === 'BUY_PROPERTY')     processBuyProperty();
        else if (message.type === 'PASS_PROPERTY')    processPassProperty();
        else if (message.type === 'UPGRADE_PROPERTY') processUpgradeProperty();
        else if (message.type === 'CARD_OK') {
            const cur2 = gameState.players[gameState.turnIndex];
            if (cur2) cur2.pendingAction = null;
            broadcastState();
        }
    }

    if (message.type === 'CHAT_MESSAGE') {
        const sender = gameState.players.find(p => p.id === peerId)?.name || 'Oyuncu';
        broadcastChat(message.payload, sender);
    }
}

document.getElementById('btn-start-game').addEventListener('click', () => {
    if (gameState.players.length < 1) return;
    gameState.status = 'playing';
    broadcastChat("🎮 Oyun Başladı!", 'Sistem');
    broadcastState();
});

// ============================================================
//  CLIENT LOGIC
// ============================================================
btnJoinRoom.addEventListener('click', () => {
    myName = inputName.value.trim() || 'Oyuncu';
    const roomCode = inputRoomCode.value.trim().toUpperCase();
    if (!roomCode) {
        lobbyError.innerText = '⚠️ Lütfen oda kodunu girin.';
        inputRoomCode.focus();
        setTimeout(() => { lobbyError.innerText = ''; }, 3000);
        return;
    }
    lobbyError.innerText = '';
    isHost = false;
    initPeer(null, () => {
        const conn = peer.connect(roomCode);
        conn.on('open', () => {
            connections['host'] = conn;
            conn.send({ type: 'JOIN', name: myName });
            showScreen('waiting');
            document.getElementById('display-room-code').innerText = roomCode;
        });
        conn.on('data', data => {
            if (data.type === 'STATE_UPDATE')   handleStateUpdate(data.payload);
            else if (data.type === 'CHAT_BROADCAST') handleChat(data.msg, data.sender);
            else if (data.type === 'ANIMATION') handleAnimationUpdate(data.payload);
        });
        conn.on('error', () => { lobbyError.innerText = "Odaya bağlanılamadı."; });
    });
});

function sendAction(type, payload = null) {
    if (isHost) handleClientMessage(myId, { type, payload });
    else if (connections['host']?.open) connections['host'].send({ type, payload });
}

// ============================================================
//  GAME MECHANICS (HOST)
// ============================================================
function processDiceRoll() {
    const player = gameState.players[gameState.turnIndex];
    if (player.isBankrupt) { nextTurn(); return; }

    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2;
    const oldPos = player.position;

    broadcastChat(`${player.name} zar attı: ${dice1}+${dice2}=${total} 🎲`, 'Sistem');

    if (player.inJail) {
        if (dice1 === dice2) {
            player.inJail = false; player.jailTurns = 0;
            broadcastChat(`${player.name} çift atarak hapisten çıktı!`, 'Sistem');
        } else {
            player.jailTurns++;
            if (player.jailTurns >= 3) {
                player.money -= 50; player.inJail = false; player.jailTurns = 0;
                broadcastChat(`${player.name} 50₺ kefaletle hapisten çıktı.`, 'Sistem');
            } else {
                broadcastChat(`${player.name} hapiste kalmaya devam ediyor.`, 'Sistem');
                player.requiresEndTurn = true;
                gameState.lastDice = total;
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
        broadcastChat(`${player.name} başlangıçtan geçti, +200₺! 🎊`, 'Sistem');
        broadcastAnimation('TOAST', { msg: `🎊 ${player.name} +200₺`, color: 'success' });
    }

    gameState.lastDice = total;
    player.requiresEndTurn = true;

    broadcastAnimation('DICE_AND_MOVE', { playerId: player.id, dice1, dice2, oldPos, newPos: player.position, moves: total });

    setTimeout(() => resolveSquare(player), 2500 + total * 300);
}

function resolveSquare(player) {
    const square = BOARD_SQUARES[player.position];
    broadcastChat(`${player.name} → ${square.name}`, 'Sistem');
    player.pendingAction = null;

    if (square.type === 'property' || square.type === 'transit') {
        const propData = gameState.properties[player.position];
        if (!propData) {
            player.pendingAction = { type: 'buy', squareId: player.position };
        } else if (propData.ownerId === player.id) {
            if (square.levels && propData.level < square.levels.length - 1)
                player.pendingAction = { type: 'upgrade', squareId: player.position };
        } else {
            const owner = gameState.players.find(p => p.id === propData.ownerId);
            let rent = square.rent || 50;
            if (square.levels && propData.level > 0) rent = square.levels[propData.level];
            player.money -= rent;
            owner.money += rent;
            broadcastChat(`💰 ${player.name} → ${owner.name}'ye ${rent}₺ kira`, 'Sistem');
            broadcastAnimation('TOAST', { msg: `💰 ${rent}₺ kira ödendi`, color: 'warning' });
        }
    } else if (square.type === 'tax') {
        player.money -= square.amount;
        broadcastAnimation('TOAST', { msg: `💸 ${player.name} -${square.amount}₺ vergi`, color: 'danger' });
    } else if (square.type === 'chance' || square.type === 'chest') {
        const cards = square.type === 'chance' ? PENALTY_CARDS : REWARD_CARDS;
        const card = cards[Math.floor(Math.random() * cards.length)];
        player.money += card.amount;
        player.pendingAction = { type: 'card', cardData: card, cardType: square.name };
        const sign = card.amount > 0 ? '+' : '';
        broadcastAnimation('TOAST', { msg: `💌 ${sign}${card.amount}₺`, color: card.amount > 0 ? 'success' : 'danger' });
    } else if (square.type === 'gotojail') {
        player.position = 10;
        player.inJail = true;
        broadcastAnimation('TOAST', { msg: `🚔 ${player.name} hapse girdi!`, color: 'danger' });
    }

    if (player.money < 0) handleBankrupt(player);
    broadcastState();
}

function processBuyProperty() {
    const player = gameState.players[gameState.turnIndex];
    const action = player.pendingAction;
    if (!action || action.type !== 'buy') return;
    const sq = BOARD_SQUARES[action.squareId];
    if (player.money >= sq.price) {
        player.money -= sq.price;
        gameState.properties[action.squareId] = { ownerId: player.id, level: 0 };
        broadcastChat(`🏠 ${player.name}, ${sq.name}'yi satın aldı!`, 'Sistem');
    } else {
        broadcastChat(`❌ Yeterli para yok.`, 'Sistem');
    }
    player.pendingAction = null;
    broadcastState();
}

function processPassProperty() {
    // Oyuncu pas geçti: pendingAction temizle, turu bitirebilir hale getir
    const player = gameState.players[gameState.turnIndex];
    player.pendingAction = null;
    broadcastState();
}

function processUpgradeProperty() {
    const player = gameState.players[gameState.turnIndex];
    const action = player.pendingAction;
    if (!action || action.type !== 'upgrade') return;
    const sq = BOARD_SQUARES[action.squareId];
    const prop = gameState.properties[action.squareId];
    const cost = sq.price / 2;
    if (player.money >= cost) {
        player.money -= cost;
        prop.level++;
        broadcastChat(`🏗️ ${sq.name} Seviye ${prop.level}!`, 'Sistem');
    }
    player.pendingAction = null;
    broadcastState();
}

function handleBankrupt(player) {
    player.isBankrupt = true;
    broadcastChat(`💀 ${player.name} İFLAS ETTİ!`, 'Sistem');
    Object.keys(gameState.properties).forEach(pos => {
        if (gameState.properties[pos].ownerId === player.id) delete gameState.properties[pos];
    });
}

function nextTurn() {
    const player = gameState.players[gameState.turnIndex];
    player.requiresEndTurn = false;
    player.pendingAction = null;
    do {
        gameState.turnIndex = (gameState.turnIndex + 1) % gameState.players.length;
    } while (gameState.players[gameState.turnIndex].isBankrupt && !isGameOver());
    gameState.lastDice = null;
    highlightSquare(-1, false);
    broadcastState();
}

function isGameOver()   { return gameState.players.filter(p => !p.isBankrupt).length <= 1; }
function checkWinCondition() {
    const active = gameState.players.filter(p => !p.isBankrupt);
    if (active.length === 1 && gameState.players.length > 1) {
        gameState.status = 'finished';
        gameState.winner = active[0].name;
    }
}

// ============================================================
//  UI UPDATES
// ============================================================
let isAnimating = false;
let hasBuiltGame = false;

function handleStateUpdate(state) {
    gameState = state;

    if (gameState.status === 'waiting') {
        updateWaitingRoomUI();
    } else if (gameState.status === 'playing') {
        if (!hasBuiltGame) {
            showScreen('game');
            hasBuiltGame = true;
        }
        if (!isAnimating) updateGameUI();
        // Update 3D scene
        createOrUpdateTokens(gameState.players);
        updateOwnerStripes(gameState.properties, gameState.players);
    } else if (gameState.status === 'finished') {
        showScreen('end');
        document.getElementById('end-subtitle').innerText = `Kazanan: ${gameState.winner || 'Belirsiz'}`;
    }
}

function handleAnimationUpdate(payload) {
    if (payload.animationType === 'DICE_AND_MOVE') {
        playDiceAnimation(payload.dice1, payload.dice2, payload.oldPos, payload.newPos, payload.playerId, payload.moves);
    } else if (payload.animationType === 'TOAST') {
        showToast(payload.msg, payload.color);
    }
}

function showToast(msg, color) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${color || ''}`;
    el.innerText = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4200);
}

function updateWaitingRoomUI() {
    document.getElementById('player-count').innerText = gameState.players.length;
    const list = document.getElementById('waiting-player-list');
    list.innerHTML = '';
    gameState.players.forEach(p => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${p.token}</span> <strong>${p.name}</strong>${p.id===myId?' <em style="color:#6c63ff">(Sen)</em>':''}`;
        list.appendChild(li);
    });
}

function updateGameUI() {
    const cur = gameState.players[gameState.turnIndex];
    const isMyTurn = cur && cur.id === myId;

    // Sidebar
    const sidebar = document.getElementById('players-sidebar');
    sidebar.innerHTML = '';
    gameState.players.forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = `player-card ${idx === gameState.turnIndex ? 'active' : ''} ${p.isBankrupt ? 'bankrupt' : ''}`;
        card.innerHTML = `
            <div class="player-token-ui">${p.token}</div>
            <div class="player-info">
                <h4>${p.name}${p.id===myId?' ★':''}</h4>
                <div class="player-money">${Math.floor(p.money)}₺</div>
            </div>`;
        sidebar.appendChild(card);
    });

    // Turn indicator
    const turnInd = document.getElementById('turn-indicator');
    turnInd.innerText = isMyTurn ? '⭐ SENİN SIRAN!' : `Sıra: ${cur?.name || '...'}`;
    turnInd.style.borderColor = isMyTurn ? '#6c63ff' : 'rgba(255,255,255,0.08)';
    turnInd.style.boxShadow = isMyTurn ? '0 0 18px rgba(108,99,255,0.4)' : 'none';

    // Buttons
    const btnRoll = document.getElementById('btn-roll-dice');
    const btnEnd  = document.getElementById('btn-end-turn');
    btnRoll.classList.add('hidden');
    btnEnd.classList.add('hidden');

    if (isMyTurn && !cur.requiresEndTurn) {
        btnRoll.classList.remove('hidden');
        btnRoll.disabled = false;
    } else if (isMyTurn && cur.requiresEndTurn && !cur.pendingAction) {
        btnEnd.classList.remove('hidden');
        btnEnd.disabled = false;
    }

    // Dice result
    const diceDiv = document.getElementById('dice-result');
    if (gameState.lastDice) {
        diceDiv.classList.remove('hidden');
        document.getElementById('dice-value').innerText = gameState.lastDice;
    } else {
        diceDiv.classList.add('hidden');
    }

    // Action prompt
    const prompt   = document.getElementById('action-prompt');
    const cardOver = document.getElementById('card-overlay');
    prompt.classList.add('hidden');
    cardOver.classList.add('hidden');

    if (isMyTurn && cur.pendingAction) {
        const action = cur.pendingAction;
        if (action.type === 'buy') {
            prompt.classList.remove('hidden');
            const sq = BOARD_SQUARES[action.squareId];
            document.getElementById('prompt-title').innerText = sq.name;
            document.getElementById('prompt-desc').innerText = `Satın Alma: ${sq.price}₺`;
            document.getElementById('btn-buy').classList.remove('hidden');
            document.getElementById('btn-upgrade').classList.add('hidden');
            document.getElementById('btn-buy').disabled = cur.money < sq.price;
        } else if (action.type === 'upgrade') {
            prompt.classList.remove('hidden');
            const sq = BOARD_SQUARES[action.squareId];
            document.getElementById('prompt-title').innerText = sq.name + " ↑";
            document.getElementById('prompt-desc').innerText = `Geliştirme: ${sq.price / 2}₺`;
            document.getElementById('btn-upgrade').classList.remove('hidden');
            document.getElementById('btn-buy').classList.add('hidden');
            document.getElementById('btn-upgrade').disabled = cur.money < sq.price / 2;
        } else if (action.type === 'card') {
            cardOver.classList.remove('hidden');
            document.getElementById('card-type').innerText = action.cardType;
            document.getElementById('card-text').innerText = action.cardData.text;
            const amtEl = document.getElementById('card-amount');
            amtEl.innerText = action.cardData.amount > 0 ? `+${action.cardData.amount}₺` : `${action.cardData.amount}₺`;
            amtEl.className = `card-amount ${action.cardData.amount > 0 ? 'pos' : 'neg'}`;
        }
    }
}

// ============================================================
//  BUTTON EVENTS
// ============================================================
document.getElementById('btn-roll-dice').addEventListener('click', () => sendAction('ROLL_DICE'));
document.getElementById('btn-end-turn').addEventListener('click', () => sendAction('END_TURN'));
document.getElementById('btn-buy').addEventListener('click', () => sendAction('BUY_PROPERTY'));
document.getElementById('btn-pass').addEventListener('click', () => sendAction('PASS_PROPERTY'));
document.getElementById('btn-upgrade').addEventListener('click', () => sendAction('UPGRADE_PROPERTY'));
document.getElementById('btn-card-ok').addEventListener('click', () => sendAction('CARD_OK'));
document.getElementById('btn-leave').addEventListener('click', () => location.reload());

document.getElementById('btn-copy-code').addEventListener('click', () => {
    const code = document.getElementById('display-room-code').innerText;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(code).catch(() => fallbackCopy(code));
    } else { fallbackCopy(code); }
    const btn = document.getElementById('btn-copy-code');
    const orig = btn.innerText;
    btn.innerText = '✅';
    setTimeout(() => { btn.innerText = orig; }, 2000);
});

function fallbackCopy(text) {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
}

document.getElementById('btn-send-chat').addEventListener('click', sendChat);
chatInput.addEventListener('keypress', e => { if (e.key === 'Enter') sendChat(); });
function sendChat() {
    const val = chatInput.value.trim();
    if (val) { sendAction('CHAT_MESSAGE', val); chatInput.value = ''; }
}

// ============================================================
//  CHAT
// ============================================================
function handleChat(msg, sender) {
    const el = document.createElement('div');
    el.className = 'chat-msg';
    el.innerHTML = sender === 'Sistem'
        ? `<span style="color:#8b95b5">[Sistem] ${msg}</span>`
        : `<b>${sender}:</b> ${msg}`;
    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ============================================================
//  DICE ANIMATION
// ============================================================
function playDiceAnimation(dice1, dice2, oldPos, newPos, playerId, moves) {
    isAnimating = true;
    const overlay = document.getElementById('dice-overlay');
    const d1 = document.getElementById('die1');
    const d2 = document.getElementById('die2');
    overlay.classList.remove('hidden');
    d1.classList.add('rolling');
    d2.classList.add('rolling');

    const faces = ['⚀','⚁','⚂','⚃','⚄','⚅'];
    const interval = setInterval(() => {
        d1.innerText = faces[Math.floor(Math.random() * 6)];
        d2.innerText = faces[Math.floor(Math.random() * 6)];
    }, 90);

    setTimeout(() => {
        clearInterval(interval);
        d1.classList.remove('rolling');
        d2.classList.remove('rolling');
        d1.innerText = faces[dice1 - 1];
        d2.innerText = faces[dice2 - 1];

        setTimeout(() => {
            overlay.classList.add('hidden');
            if (moves > 0) {
                // 3D token animation
                animateToken(playerId, oldPos, newPos, moves);
                setTimeout(() => {
                    isAnimating = false;
                    updateGameUI();
                }, 2500 + moves * 310);
            } else {
                isAnimating = false;
                updateGameUI();
            }
        }, 1400);
    }, 1000);
}
