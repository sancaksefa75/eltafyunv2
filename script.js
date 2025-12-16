// Script yüklendi

// Oyun değişkenleri
let gameMode = '';
let currentPlayer = 1;
let gameBoard = [];
let playerScores = [0, 0];
let playerSets = [0, 0];
let playerFruits = [[], []];
let openedBoxes = 0;
let gameEnded = false;
let playerNames = ['Oyuncu 1', 'Bilgisayar'];
let isJokerMenuOpen = false; // Joker menüsü açık mı?

// Joker değişkenleri
let jokerPositions = []; // Joker'ların pozisyonları
let usedJokers = [[], []]; // Kullanılan joker'lar [oyuncu1, oyuncu2]
let peekedBoxes = new Set(); // Göz atılan kutular

// Meyve listesi, isimleri ve renkleri
const fruits = [
    '🍎', '🍌', '🍊', '🍇', '🍓', '🍑', '🥝', '🍍',
    '🥭', '🍒'
];

// Joker listesi
const jokers = [
    { id: 'steal', name: 'Meyve Çalma', emoji: '🤏', description: 'Rakibin istediğin meyvesini al' },
    { id: 'steal2', name: 'Meyve Çalma 2', emoji: '👐', description: 'Rakibin istediğin meyvesini al' },
    { id: 'reset', name: 'Sıfırlama', emoji: '🔄', description: 'Rakibin meyvesini kutuya geri çevir' },
    { id: 'reveal', name: 'Kutu Görme', emoji: '👀', description: '5 saniye tüm kutuları gör' },
    { id: 'complete', name: 'Tamamlama', emoji: '✨', description: '2 adetli meyveni 3 yap' }
];

const fruitNames = {
    '🍎': 'Elma',
    '🍌': 'Muz',
    '🍊': 'Portakal',
    '🍇': 'Üzüm',
    '🍓': 'Çilek',
    '🍑': 'Şeftali',
    '🥝': 'Kivi',
    '🍍': 'Ananas',
    '🥭': 'Mango',
    '🍒': 'Kiraz'
};

const fruitColors = {
    '🍎': '#FF6B6B',  // Kırmızı - Elma
    '🍌': '#FFD93D',  // Sarı - Muz
    '🍊': '#FFA500',  // Turuncu - Portakal
    '🍇': '#9370DB',  // Mor - Üzüm
    '🍓': '#FF69B4',  // Pembe - Çilek
    '🍑': '#FFDAB9',  // Açık şeftali - Şeftali
    '🥝': '#32CD32',  // Yeşil - Kivi
    '🍍': '#FFFF00',  // Parlak sarı - Ananas
    '🥭': '#FFA07A',  // Açık turuncu - Mango
    '🍒': '#DC143C'   // Koyu kırmızı - Kiraz
};

// Skor renkleri (adet bazlı)
const scoreColors = {
    1: '#FFD700',  // Sarı - 1 adet
    2: '#FF6B6B',  // Kırmızı - 2 adet
    3: '#32CD32'   // Yeşil - 3 adet (set)
};

// Yerel oyun başlatma
function startGame(mode) {
    gameMode = mode;

    // Mod'a göre UI güncelle
    const player2Input = document.getElementById('player2Input');
    if (mode === 'ai') {
        if (player2Input) player2Input.style.display = 'none';
        playerNames[0] = document.getElementById('player1Name').value.trim() || 'Oyuncu';
        playerNames[1] = 'Bilgisayar';
    } else {
        if (player2Input) player2Input.style.display = 'block';
        playerNames[0] = document.getElementById('player1Name').value.trim() || 'Oyuncu 1';
        playerNames[1] = document.getElementById('player2Name').value.trim() || 'Oyuncu 2';
    }

    document.getElementById('modeSelection').style.display = 'none';
    document.getElementById('gameArea').style.display = 'block';

    initializeLocalGame();
}

// Yerel oyun başlatma
function initializeLocalGame() {
    currentPlayer = 1;
    playerScores = [0, 0];
    playerSets = [0, 0];
    playerFruits = [[], []];
    openedBoxes = 0;
    gameEnded = false;

    // Önceki oyun verilerini temizle
    localStorage.removeItem('player1Sets');
    localStorage.removeItem('player2Sets');

    // Arka plan müziğini başlat (hata durumunda devam et)
    try {
        startBackgroundMusic();
    } catch (error) {
        console.warn('⚠️ Müzik başlatılamadı, devam ediliyor:', error);
    }

    // Oyun tahtasını oluştur
    createGameBoard();

    // UI'yi güncelle
    updateUI();

    // Sıra göstergesini güncelle
    updateTurnIndicator();
}

// Oyun tahtasını oluştur
function createGameBoard() {
    const gameBoardElement = document.getElementById('gameBoard');
    gameBoardElement.innerHTML = '';

    // Meyveleri dağıt (her meyveden 3 adet) - 30 kutu
    gameBoard = [];
    for (let fruit of fruits) {
        for (let i = 0; i < 3; i++) {
            gameBoard.push(fruit);
        }
    }

    // 5 joker ekle
    jokerPositions = [];
    for (let i = 0; i < 5; i++) {
        const randomJoker = jokers[Math.floor(Math.random() * jokers.length)];
        gameBoard.push({ type: 'joker', joker: randomJoker });
        jokerPositions.push(30 + i);
    }

    // Karıştır
    shuffleArray(gameBoard);

    // Kutuları oluştur (35 kutu toplam)
    for (let i = 0; i < 35; i++) {
        const box = document.createElement('div');
        box.className = 'box';
        box.dataset.index = i;

        if (gameBoard[i].type === 'joker') {
            // Joker kutusu
            box.classList.add('joker-box');
            box.dataset.joker = gameBoard[i].joker.id;
            box.onclick = () => openJokerBox(i);
        } else {
            // Normal meyve kutusu
            box.dataset.fruit = gameBoard[i];
            box.onclick = () => openBox(i);
        }

        gameBoardElement.appendChild(box);
    }
}

// Dizi karıştırma fonksiyonu
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Kutu açma fonksiyonu
function openBox(index) {
    if (gameEnded) return;
    if (isJokerMenuOpen) return; // Joker menüsü açıkken kutu açma

    const box = document.querySelector(`[data-index="${index}"]`);
    if (box.classList.contains('opened')) return;

    // Kutu tıklama sesi
    playSound('click');

    // Meyveyi göster
    const fruit = gameBoard[index];
    box.classList.add('opened');
    box.textContent = fruit;
    openedBoxes++;

    // Meyve animasyonu (büyüyerek küçülerek)
    animateFruitReveal(box, fruit);

    // Meyveyi oyuncuya ekle
    playerFruits[currentPlayer - 1].push(fruit);

    // Skoru güncelle
    updateScores();

    // UI'yi güncelle
    updateUI();

    // Oyun bitti mi kontrol et
    if (openedBoxes === 35) {
        endGame();
        return;
    }

    // Sırayı değiştir
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();

    // AI moduysa ve AI'nın sırasıysa hamle yap (AI ikinci oyuncu - currentPlayer 2)
    if (gameMode === 'ai' && currentPlayer === 2 && !gameEnded) {
        setTimeout(() => makeAIMove(), 1500);
    }
}

// Joker kutusu açma
function openJokerBox(index) {
    if (gameEnded) return;

    const box = document.querySelector(`[data-index="${index}"]`);
    if (box.classList.contains('opened')) return;

    // Kutu tıklama sesi
    playSound('click');

    // Joker kutusunu normal kutu gibi aç
    box.classList.add('opened');
    const jokerData = gameBoard[index];
    openedBoxes++;

    // Joker animasyonu (sessiz, normal meyve gibi)
    animateJokerReveal(box, jokerData.joker);

    // AI ise otomatik joker seçimi yap, değilse menü göster
    if (gameMode === 'ai' && currentPlayer === 2) {
        setTimeout(() => {
            makeAIJokerChoice(jokerData.joker, index);
        }, 1000);
    } else {
        // Joker seçim menüsünü göster
        setTimeout(() => {
            showJokerMenu(jokerData.joker, index);
        }, 1000);
    }
}

// Joker açılma animasyonu (sessiz, normal meyve gibi)
function animateJokerReveal(box, joker) {
    const jokerElement = document.createElement('div');
    jokerElement.className = 'joker-reveal-quiet';
    jokerElement.textContent = joker.emoji;
    jokerElement.style.left = `${box.offsetLeft + box.offsetWidth / 2}px`;
    jokerElement.style.top = `${box.offsetTop + box.offsetHeight / 2}px`;

    document.body.appendChild(jokerElement);

    // Kısa animasyon sonrası kaldır
    setTimeout(() => {
        jokerElement.remove();
    }, 800);
}

// Meyve açılma animasyonu
function animateFruitReveal(box, fruit) {
    const fruitElement = document.createElement('div');
    fruitElement.className = 'fruit-reveal';
    fruitElement.textContent = fruit;
    fruitElement.style.left = `${box.offsetLeft + box.offsetWidth / 2}px`;
    fruitElement.style.top = `${box.offsetTop + box.offsetHeight / 2}px`;

    document.body.appendChild(fruitElement);

    // Animasyon sonrası kaldır
    setTimeout(() => {
        fruitElement.remove();
    }, 800);
}

// Ses oynatma fonksiyonu
function playSound(soundType) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        switch(soundType) {
            case 'click':
                // Kutu tıklama sesi
                oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.05);
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.2);
                break;

            case 'set':
                // Set tamamlanma sesi
                oscillator.frequency.setValueAtTime(523, audioContext.currentTime); // C5
                oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1); // E5
                oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2); // G5
                gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
                break;
        }
    } catch (e) {
        // Ses desteklenmiyorsa sessizce geç
        console.log('Ses efekti desteklenmiyor');
    }
}

// Skorları güncelle
function updateScores() {
    // Her oyuncunun meyvelerini say
    for (let player = 0; player < 2; player++) {
        const fruitCount = {};
        playerFruits[player].forEach(fruit => {
            fruitCount[fruit] = (fruitCount[fruit] || 0) + 1;
        });

        // Set sayısını hesapla (3'er adet)
        let sets = 0;
        Object.values(fruitCount).forEach(count => {
            sets += Math.floor(count / 3);
        });

        playerSets[player] = sets;
        playerScores[player] = playerFruits[player].length;
    }
}

// UI'yi güncelle
function updateUI() {
    // Skorları güncelle
    document.getElementById('score1').textContent = playerScores[0];
    document.getElementById('score2').textContent = playerScores[1];
    document.getElementById('sets1').textContent = playerSets[0];
    document.getElementById('sets2').textContent = playerSets[1];

    // Toplanan meyveleri göster
    updateCollectedFruits(1);
    updateCollectedFruits(2);
}

// Toplanan meyveleri göster
function updateCollectedFruits(player) {
    const collectedElement = document.getElementById(`collected${player}`);
    collectedElement.innerHTML = '';

    const fruitCount = {};
    playerFruits[player - 1].forEach(fruit => {
        fruitCount[fruit] = (fruitCount[fruit] || 0) + 1;
    });

    Object.entries(fruitCount).forEach(([fruit, count]) => {
        const fruitDiv = document.createElement('div');
        fruitDiv.className = 'fruit-item';

        // Meyve adı ve adet
        const fruitName = fruitNames[fruit] || 'Meyve';
        const scoreColor = scoreColors[Math.min(count, 3)]; // 1:sarı, 2:kırmızı, 3+:yeşil

        fruitDiv.innerHTML = `
            <span class="fruit-emoji">${fruit}</span>
            <span class="fruit-name">${fruitName}</span>
            <span class="fruit-count" style="color: ${scoreColor}">x${count}</span>
        `;

        // Set tamamlandıysa (3 adet) görsel olarak göster
        if (count >= 3) {
            fruitDiv.classList.add('set-complete');
            fruitDiv.innerHTML += ' <span class="set-indicator">🎉 SET!</span>';
        }

        collectedElement.appendChild(fruitDiv);
    });

    // Set tamamlanma kontrolü (sadece yeni set için)
    checkForNewSet(player, fruitCount);
}

// Joker menüsünü göster
function showJokerMenu(joker, boxIndex) {
    isJokerMenuOpen = true; // Menü açıldığında kutu tıklamasını engelle

    const jokerMenu = document.createElement('div');
    jokerMenu.className = 'joker-menu-overlay';
    jokerMenu.innerHTML = `
        <div class="joker-menu">
            <div class="joker-header">
                <div class="joker-icon">${joker.emoji}</div>
                <h2>${joker.name}</h2>
                <p>${joker.description}</p>
            </div>
            <div class="joker-actions" id="jokerActions">
                <!-- Joker türüne göre butonlar buraya eklenecek -->
            </div>
            <button class="joker-cancel" onclick="cancelJoker()">Vazgeç</button>
        </div>
    `;

    document.body.appendChild(jokerMenu);

    // Joker türüne göre aksiyonları göster
    setupJokerActions(joker, boxIndex);
}

// Joker aksiyonlarını ayarla
function setupJokerActions(joker, boxIndex) {
    const actionsContainer = document.getElementById('jokerActions');

    switch(joker.id) {
        case 'steal':
            // Rakibin meyvelerini göster
            const opponentFruits = playerFruits[1 - (currentPlayer - 1)];
            if (opponentFruits.length === 0) {
                actionsContainer.innerHTML = '<p>Rakip hiç meyve toplamadı!</p>';
                return;
            }

            const uniqueFruits = [...new Set(opponentFruits)];
            uniqueFruits.forEach(fruit => {
                const count = opponentFruits.filter(f => f === fruit).length;
                const button = document.createElement('button');
                button.className = 'joker-action-btn';
                button.innerHTML = `${fruit} x${count}`;
                button.onclick = () => useStealJoker(fruit);
                actionsContainer.appendChild(button);
            });
            break;

        case 'steal2':
            // Rakibin meyvelerini göster (2. çalma jokeri)
            const oppFruits2 = playerFruits[1 - (currentPlayer - 1)];
            if (oppFruits2.length === 0) {
                actionsContainer.innerHTML = '<p>Rakip hiç meyve toplamadı!</p>';
                return;
            }

            const uniqueFruits2 = [...new Set(oppFruits2)];
            uniqueFruits2.forEach(fruit => {
                const count = oppFruits2.filter(f => f === fruit).length;
                const button = document.createElement('button');
                button.className = 'joker-action-btn';
                button.innerHTML = `${fruit} x${count}`;
                button.onclick = () => useStealJoker2(fruit);
                actionsContainer.appendChild(button);
            });
            break;

        case 'reset':
            // Rakibin meyvelerini göster
            const oppFruits = playerFruits[1 - (currentPlayer - 1)];
            if (oppFruits.length === 0) {
                actionsContainer.innerHTML = '<p>Rakip hiç meyve toplamadı!</p>';
                return;
            }

            const uniqueOppFruits = [...new Set(oppFruits)];
            uniqueOppFruits.forEach(fruit => {
                const count = oppFruits.filter(f => f === fruit).length;
                const button = document.createElement('button');
                button.className = 'joker-action-btn';
                button.innerHTML = `${fruit} x${count} sıfırla`;
                button.onclick = () => useResetJoker(fruit);
                actionsContainer.appendChild(button);
            });
            break;

        case 'reveal':
            // Tüm meyveleri listele (insan ve AI'nin topladığı)
            const allFruits = new Set([...playerFruits[0], ...playerFruits[1]]);
            const fruitOptions = Array.from(allFruits);

            if (fruitOptions.length === 0) {
                actionsContainer.innerHTML = '<p>Henüz hiç meyve toplanmamış!</p>';
                return;
            }

            actionsContainer.innerHTML = `
                <p>Hangi meyvenin yerlerini görmek istiyorsun?</p>
                <div class="fruit-selection">
                    ${fruitOptions.map(fruit => `
                        <button class="fruit-select-btn" onclick="useRevealJoker('${fruit}')">
                            ${fruit}
                        </button>
                    `).join('')}
                </div>
            `;
            break;

        case 'skip':
            actionsContainer.innerHTML = `
                <p>Sıran otomatik olarak geçecek!</p>
                <button class="joker-action-btn confirm" onclick="useSkipJoker()">Sırayı Atla</button>
            `;
            break;

        case 'complete':
            // Oyuncunun 2 adetli meyvelerini bul
            const playerFruitsCount = {};
            playerFruits[currentPlayer - 1].forEach(fruit => {
                playerFruitsCount[fruit] = (playerFruitsCount[fruit] || 0) + 1;
            });

            const twoCountFruits = Object.entries(playerFruitsCount)
                .filter(([fruit, count]) => count === 2)
                .map(([fruit]) => fruit);

            if (twoCountFruits.length === 0) {
                actionsContainer.innerHTML = '<p>2 adetli hiçbir meyven yok!</p>';
                return;
            }

            twoCountFruits.forEach(fruit => {
                const button = document.createElement('button');
                button.className = 'joker-action-btn';
                button.innerHTML = `${fruit} → 3 yap`;
                button.onclick = () => useCompleteJoker(fruit);
                actionsContainer.appendChild(button);
            });
            break;
    }
}

// Joker fonksiyonları
function useStealJoker(fruit) {
    const opponentIndex = 1 - (currentPlayer - 1);
    const fruitIndex = playerFruits[opponentIndex].indexOf(fruit);

    if (fruitIndex !== -1) {
        // Meyveyi rakibin elinden al
        playerFruits[opponentIndex].splice(fruitIndex, 1);
        playerFruits[currentPlayer - 1].push(fruit);

        showJokerResult('Meyve başarıyla çalındı!', fruit);
        } else {
        showJokerResult('Rakip bu meyveye sahip değil!', '❌');
    }

    closeJokerMenu();
    updateUI();
    updateScores();

    // Joker kullandiktan sonra sırayı değiştir
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();
}

function useStealJoker2(fruit) {
    const opponentIndex = 1 - (currentPlayer - 1);
    const fruitIndex = playerFruits[opponentIndex].indexOf(fruit);

    if (fruitIndex !== -1) {
        // Meyveyi rakibin elinden al
        playerFruits[opponentIndex].splice(fruitIndex, 1);
        playerFruits[currentPlayer - 1].push(fruit);

        showJokerResult('Meyve başarıyla çalındı! (2. Joker)', fruit);
        } else {
        showJokerResult('Rakip bu meyveye sahip değil!', '❌');
    }

    closeJokerMenu();
    updateUI();
    updateScores();

    // Joker kullandiktan sonra sırayı değiştir
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();
}

function useResetJoker(fruit) {
    const opponentIndex = 1 - (currentPlayer - 1);
    const fruitIndices = [];
    playerFruits[opponentIndex].forEach((f, index) => {
        if (f === fruit) fruitIndices.push(index);
    });

    // Rakibin tüm o meyvelerini kaldır
    fruitIndices.reverse().forEach(index => {
        playerFruits[opponentIndex].splice(index, 1);
    });

    showJokerResult('Meyveler sıfırlandı!', fruit);

    closeJokerMenu();
    updateUI();
    updateScores();

    // Joker kullandiktan sonra sırayı değiştir
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();
}

function useRevealJoker(selectedFruit) {
    // Seçilen meyvenin tüm kutularını bul ve göster
    const fruitBoxes = [];
    for (let i = 0; i < 35; i++) {
        if (gameBoard[i] === selectedFruit && !document.querySelector(`[data-index="${i}"]`).classList.contains('opened')) {
            fruitBoxes.push(i);
        }
    }

    if (fruitBoxes.length === 0) {
        showJokerResult('Bu meyvenin hiç kapalı kutusu kalmadı!', '❌');
        closeJokerMenu();
        return;
    }

    // Tüm seçilen meyve kutularını göster
    fruitBoxes.forEach(boxIndex => {
        const box = document.querySelector(`[data-index="${boxIndex}"]`);
        const originalContent = box.innerHTML;

        // Kutuyu göster
        box.innerHTML = selectedFruit;
        box.classList.add('revealed-fruit');

        // 5 saniye sonra geri çevir
        setTimeout(() => {
            box.innerHTML = originalContent;
            box.classList.remove('revealed-fruit');
        }, 5000);
    });

    showJokerResult(`${selectedFruit} meyvesinin ${fruitBoxes.length} kutusu 5 saniye görüldü!`, selectedFruit);
    closeJokerMenu();

    // Joker kullandiktan sonra sırayı değiştir
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();
}

function useSkipJoker() {
    // Sadece sırayı değiştir, meyve alma
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();

    showJokerResult('Sıra atlandı!', '⏭️');
    closeJokerMenu();

    // Joker kullandiktan sonra tekrar sırayı değiştir (çift değişim)
    // Bu şekilde joker kullanıcı sıra kaybeder
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();
}

function useCompleteJoker(fruit) {
    // Önce rakibin elinde bu meyveden var mı kontrol et
    const opponentFruits = playerFruits[1 - (currentPlayer - 1)];
    const hasInOpponent = opponentFruits.includes(fruit);

    if (hasInOpponent) {
        showJokerResult('Rakipte bu meyve var, tamamlanamaz!', '❌');
        closeJokerMenu();
        return;
    }

    // 2 adetli meyveyi 3 yap
    playerFruits[currentPlayer - 1].push(fruit);

    // Rastgele bir kutu bul ve otomatik aç (eğer hala kapalıysa)
    const availableBoxes = gameBoard
        .map((item, index) => ({ item, index }))
        .filter(({ item, index }) =>
            !document.querySelector(`[data-index="${index}"]`)?.classList.contains('opened') &&
            item === fruit
        );

    if (availableBoxes.length > 0) {
        const randomBox = availableBoxes[Math.floor(Math.random() * availableBoxes.length)];
        const boxElement = document.querySelector(`[data-index="${randomBox.index}"]`);

        setTimeout(() => {
            if (boxElement && !boxElement.classList.contains('opened')) {
                // Kutuyu otomatik aç
                boxElement.classList.add('opened');
                boxElement.textContent = fruit;
                openedBoxes++;

                // Meyveyi oyuncuya ekle (zaten eklendi ama tutarlılık için)
                playerFruits[currentPlayer - 1].push(fruit);
                updateUI();
                updateScores();
                checkForNewSet(currentPlayer, getFruitCount(currentPlayer));
            }
        }, 1000);
    }

    showJokerResult('Meyve tamamlandı ve kutu açıldı!', fruit);

    closeJokerMenu();
    updateUI();
    updateScores();
    checkForNewSet(currentPlayer, getFruitCount(currentPlayer));

    // Joker kullandiktan sonra sırayı değiştir
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateTurnIndicator();
}

// AI joker karar verme sistemi
function makeAIJokerChoice(joker, boxIndex) {
    isJokerMenuOpen = true; // AI joker seçerken kutu tıklamasını engelle

    // AI düşünüyor göstergesi
    const thinkingIndicator = document.createElement('div');
    thinkingIndicator.className = 'ai-thinking';
    thinkingIndicator.innerHTML = `
        <div class="spinner"></div>
        <div>Bilgisayar düşünüyor...</div>
        <div style="font-size: 0.8em; opacity: 0.7; margin-top: 10px;">Joker seçimi yapıyor</div>
    `;
    document.body.appendChild(thinkingIndicator);

    setTimeout(() => {
        thinkingIndicator.remove();

        // AI joker kullandıktan sonra sırayı insana geçir
        currentPlayer = 1; // AI'den insana geçiş
        updateTurnIndicator();
        switch(joker.id) {
            case 'steal':
                // AI'nin çalabileceği meyveler var mı?
                const aiFruitCount = getFruitCount(2); // AI (oyuncu 2)
                const humanFruits = playerFruits[0]; // İnsan (oyuncu 1)
                const stealableFruits = [...new Set(humanFruits)];

                if (stealableFruits.length > 0) {
                    const randomFruit = stealableFruits[Math.floor(Math.random() * stealableFruits.length)];
                    useStealJoker(randomFruit);
                } else {
                    cancelJoker();
                }
                break;

            case 'steal2':
                // İkinci çalma jokeri - aynı mantık
                const stealableFruits2 = [...new Set(playerFruits[0])]; // İnsan meyveleri
                if (stealableFruits2.length > 0) {
                    const randomFruit2 = stealableFruits2[Math.floor(Math.random() * stealableFruits2.length)];
                    useStealJoker2(randomFruit2);
                } else {
                    cancelJoker();
                }
                break;

            case 'reset':
                // AI'nin sıfırlayabileceği meyveler var mı?
                const resettableFruits = [...new Set(playerFruits[0])]; // İnsan meyveleri
                if (resettableFruits.length > 0) {
                    const randomFruit3 = resettableFruits[Math.floor(Math.random() * resettableFruits.length)];
                    useResetJoker(randomFruit3);
                } else {
                    cancelJoker();
                }
                break;

            case 'reveal':
                // Rastgele bir meyve seç (insan veya AI'nin topladığı)
                const allFruits = [...new Set([...playerFruits[0], ...playerFruits[1]])];
                if (allFruits.length > 0) {
                    const randomFruit = allFruits[Math.floor(Math.random() * allFruits.length)];
                    useRevealJoker(randomFruit);
                } else {
                    cancelJoker();
                }
                break;

            case 'complete':
                // AI'nin 2 adetli meyveleri var mı?
                const aiFruitCount2 = getFruitCount(2); // AI oyuncu 2
                const twoCountFruits = Object.keys(aiFruitCount2).filter(fruit => aiFruitCount2[fruit] === 2);

                if (twoCountFruits.length > 0) {
                    const randomFruit4 = twoCountFruits[Math.floor(Math.random() * twoCountFruits.length)];
                    useCompleteJoker(randomFruit4);
                } else {
                    cancelJoker();
                }
                break;

            default:
                cancelJoker();
                break;
        }
    }, 1500); // AI düşünme süresi
}

// Yardımcı fonksiyonlar
function getFruitCount(player) {
    const fruitCount = {};
    playerFruits[player - 1].forEach(fruit => {
        fruitCount[fruit] = (fruitCount[fruit] || 0) + 1;
    });
    return fruitCount;
}

function showJokerResult(message, emoji) {
    const result = document.createElement('div');
    result.className = 'joker-result';
    result.innerHTML = `
        <div class="result-content">
            <div class="result-emoji">${emoji}</div>
            <div class="result-message">${message}</div>
        </div>
    `;

    document.body.appendChild(result);

    setTimeout(() => {
        result.remove();
    }, 2000);
}

function cancelJoker() {
    closeJokerMenu();
    // Joker iptal edildi, sıranın devam etmesine izin ver
    setTimeout(() => {
        if (gameMode === 'ai' && currentPlayer === 1) {
            makeAIMove();
        }
    }, 500);
}

function closeJokerMenu() {
    const menu = document.querySelector('.joker-menu-overlay');
    if (menu) menu.remove();
    isJokerMenuOpen = false; // Menü kapandığında kutu tıklamasını aktif et
}

// AI hamle sistemi
function makeAIMove() {
    if (gameEnded || isJokerMenuOpen) return;

    // Açılmamış kutuları bul
    const closedBoxes = [];
    for (let i = 0; i < 35; i++) {
        const box = document.querySelector(`[data-index="${i}"]`);
        if (box && !box.classList.contains('opened')) {
            closedBoxes.push(i);
        }
    }

    if (closedBoxes.length === 0) return;

    // AI stratejisi:
    // 1. Önce eksik meyveleri tamamlamaya çalış (2 adet olanları 3 yap)
    // 2. Joker varsa %70 şansla aç
    // 3. Yoksa rastgele aç

    let bestMove = null;

    // AI'nin kendi meyvelerini kontrol et (AI ikinci oyuncu - currentPlayer 2)
    const aiPlayerIndex = 1; // AI her zaman ikinci oyuncu
    const humanPlayerIndex = 0; // İnsan her zaman birinci oyuncu
    const aiFruits = playerFruits[aiPlayerIndex];
    const humanFruits = playerFruits[humanPlayerIndex];

    const aiFruitCount = {};
    aiFruits.forEach(fruit => {
        aiFruitCount[fruit] = (aiFruitCount[fruit] || 0) + 1;
    });

    const humanFruitCount = {};
    humanFruits.forEach(fruit => {
        humanFruitCount[fruit] = (humanFruitCount[fruit] || 0) + 1;
    });

    // 1. Öncelik: AI'nin kendi 2 adetli meyvelerini 3 yap (set tamamla)
    const aiTwoCountFruits = Object.keys(aiFruitCount).filter(fruit => aiFruitCount[fruit] === 2);
    for (const fruit of aiTwoCountFruits) {
        for (const boxIndex of closedBoxes) {
            if (gameBoard[boxIndex] === fruit) {
                bestMove = boxIndex;
                break;
            }
        }
        if (bestMove !== null) break;
    }

    // 2. İkinci öncelik: İnsanın 2 adetli meyvelerini açma (set'ini bozma)
    if (bestMove === null) {
        const humanTwoCountFruits = Object.keys(humanFruitCount).filter(fruit => humanFruitCount[fruit] === 2);
        for (const fruit of humanTwoCountFruits) {
            for (const boxIndex of closedBoxes) {
                if (gameBoard[boxIndex] === fruit) {
                    bestMove = boxIndex;
                    break;
                }
            }
            if (bestMove !== null) break;
        }
    }

    // Set tamamlamak için kutu bulunmadıysa, joker kontrolü
    if (bestMove === null) {
        // Joker'ları bul (%70 şansla aç)
        const jokerBoxes = closedBoxes.filter(index => jokerPositions.includes(index));
        if (jokerBoxes.length > 0 && Math.random() < 0.7) {
            bestMove = jokerBoxes[Math.floor(Math.random() * jokerBoxes.length)];
        }
    }

    // Hala hamle bulunmadıysa rastgele seç
    if (bestMove === null) {
        bestMove = closedBoxes[Math.floor(Math.random() * closedBoxes.length)];
    }

    // Hamleyi yap
    setTimeout(() => {
        const box = document.querySelector(`[data-index="${bestMove}"]`);
        if (box && !box.classList.contains('opened')) {
            if (jokerPositions.includes(bestMove)) {
                openJokerBox(bestMove);
            } else {
                openBox(bestMove);
            }
        }
    }, 500);
}

// Yeni set tamamlanma kontrolü
function checkForNewSet(player, fruitCount) {
    // Bu oyuncunun önceki meyve durumunu kontrol et
    const playerKey = `player${player}Sets`;
    const previousSets = JSON.parse(localStorage.getItem(playerKey) || '{}');

    Object.entries(fruitCount).forEach(([fruit, count]) => {
        const previousCount = previousSets[fruit] || 0;

        // Eğer bu meyveden tam olarak 3, 6, 9... adet varsa VE önceki count'tan farklıysa
        // Sadece tam set sayısında artış varsa kutlama göster
        if (count >= 3 && count % 3 === 0 && previousCount !== count) {
            // Bu yeni bir set tamamlanması
            celebrateSet(player, fruit);
        }
    });

    // Güncel durumu kaydet
    localStorage.setItem(playerKey, JSON.stringify(fruitCount));
}

// Set tamamlanma kutlaması
function celebrateSet(player, fruit) {
    // Set tamamlanma sesi
    playSound('set');

    // Ekran animasyonu
    const celebration = document.createElement('div');
    celebration.className = 'celebration';
    celebration.innerHTML = `
        <div class="celebration-content">
            <div class="celebration-fruit">${fruit}</div>
            <div class="celebration-text">SET TAMAMLANDI!</div>
            <div class="celebration-player">${playerNames[player - 1]}</div>
        </div>
    `;

    document.body.appendChild(celebration);

    // Animasyon sonrası kaldır
    setTimeout(() => {
        celebration.remove();
    }, 3000);
}

// Arka plan müziği
function startBackgroundMusic() {
    try {
        // Basit melodi oluştur
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        let isPlaying = false;

        function playMelody() {
            if (isPlaying) return;

            isPlaying = true;
            const notes = [523, 587, 659, 698, 784, 880, 988, 1047]; // C5 - C6
            let noteIndex = 0;

            const playNote = () => {
                if (!isPlaying || noteIndex >= notes.length) {
                    isPlaying = false;
                    return;
                }

                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);

                oscillator.frequency.setValueAtTime(notes[noteIndex], audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);

                noteIndex = (noteIndex + 1) % notes.length;

                // 0.5 saniye sonra bir sonraki nota
                setTimeout(playNote, 500);
            };

            playNote();

            // 10 saniye sonra dur
            setTimeout(() => {
                isPlaying = false;
            }, 10000);
        }

        // Sayfa tıklandığında müzik başlasın
        document.addEventListener('click', () => {
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
            playMelody();
        }, { once: true });

    } catch (e) {
        console.log('Müzik desteklenmiyor');
    }
}

// Sıra göstergesini güncelle
function updateTurnIndicator() {
    const playerName = playerNames[currentPlayer - 1];
    document.getElementById('currentPlayer').textContent = playerName;
}

// Oyunu bitir
function endGame() {
    gameEnded = true;

    // Kazananı belirle
    let winnerIndex = -1; // -1: berabere, 0: oyuncu 1, 1: oyuncu 2
    let winnerMessage = '';

    if (playerSets[0] > playerSets[1]) {
        winnerIndex = 0;
        winnerMessage = `🎉 ${playerNames[0]} Kazandı! 🎉`;
    } else if (playerSets[1] > playerSets[0]) {
        winnerIndex = 1;
        winnerMessage = `🎉 ${playerNames[1]} Kazandı! 🎉`;
    } else {
        // Beraberlik durumunda toplam meyve sayısına bak
        if (playerScores[0] > playerScores[1]) {
            winnerIndex = 0;
            winnerMessage = `🎉 ${playerNames[0]} Kazandı! 🎉`;
        } else if (playerScores[1] > playerScores[0]) {
            winnerIndex = 1;
            winnerMessage = `🎉 ${playerNames[1]} Kazandı! 🎉`;
        } else {
            winnerMessage = '🤝 Berabere! 🤝';
        }
    }

    // Bitiş ekranını göster
    showEndGameScreen(winnerIndex, winnerMessage);
}

// Bitiş ekranını göster
function showEndGameScreen(winnerIndex, winnerMessage) {
    const endGameScreen = document.createElement('div');
    endGameScreen.className = 'end-game-screen';
    endGameScreen.innerHTML = `
        <div class="end-game-content">
            <div class="winner-announcement">
                <h1 class="winner-message">${winnerMessage}</h1>
            </div>

            <div class="final-scores">
                <h2>Oyun Sonucu</h2>
                <div class="score-cards">
                    <div class="score-card ${winnerIndex === 0 ? 'winner' : ''}">
                        <div class="player-name">${playerNames[0]}</div>
                        <div class="player-stats">
                            <div class="stat-item">
                                <span class="stat-label">Set Sayısı:</span>
                                <span class="stat-value">${playerSets[0]}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Toplam Meyve:</span>
                                <span class="stat-value">${playerScores[0]}</span>
                            </div>
                        </div>
                        ${winnerIndex === 0 ? '<div class="winner-badge">🏆</div>' : ''}
                    </div>

                    <div class="score-card ${winnerIndex === 1 ? 'winner' : ''}">
                        <div class="player-name">${playerNames[1]}</div>
                        <div class="player-stats">
                            <div class="stat-item">
                                <span class="stat-label">Set Sayısı:</span>
                                <span class="stat-value">${playerSets[1]}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Toplam Meyve:</span>
                                <span class="stat-value">${playerScores[1]}</span>
                            </div>
                        </div>
                        ${winnerIndex === 1 ? '<div class="winner-badge">🏆</div>' : ''}
                    </div>
                </div>
            </div>

            <div class="game-actions">
                <button onclick="resetGame()" class="play-again-btn">Tekrar Oyna</button>
                <button onclick="showModeSelection()" class="change-names-btn">İsimleri Değiştir</button>
            </div>
        </div>
    `;

    document.body.appendChild(endGameScreen);

    // Kazanana özel animasyon
    if (winnerIndex !== -1) {
        const winnerCard = endGameScreen.querySelectorAll('.score-card')[winnerIndex];
        winnerCard.classList.add('celebration-animation');
    }
}

// Oyunu sıfırla
function resetGame() {
    // Bitiş ekranını kaldır
    const endGameScreen = document.querySelector('.end-game-screen');
    if (endGameScreen) {
        endGameScreen.remove();
    }

    // Eski game over ekranını da kaldır (varsa)
    document.getElementById('gameOver').style.display = 'none';

    initializeLocalGame();
}

// Mod seçimine dön
function showModeSelection() {
    document.getElementById('gameArea').style.display = 'none';
    document.getElementById('modeSelection').style.display = 'block';
    gameEnded = false;
}